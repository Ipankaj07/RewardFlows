"use strict";
/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCatalog = getCatalog;
exports.redeem = redeem;
exports.getHistory = getHistory;
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const RedemptionCatalog_1 = __importDefault(require("../models/RedemptionCatalog"));
const redemption_service_1 = require("../services/redemption.service");
const utils_1 = require("../utils");
/**
 * GET /api/redemption/catalog
 * Get redemption catalog
 */
async function getCatalog(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const items = await RedemptionCatalog_1.default.find({
        ...tenantFilter,
        isActive: true,
    })
        .sort({ pointsRequired: 1 })
        .lean();
    return (0, utils_1.successResponse)(res, { items });
}
/**
 * POST /api/redemption/redeem
 * Redeem loyalty points
 */
async function redeem(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const userId = req.user.userId;
    const { type, catalogItemId, shippingAddress, points } = req.body;
    try {
        if (type === 'catalog') {
            if (!catalogItemId) {
                return (0, utils_1.errorResponse)(res, 'Catalog item ID is required', 400);
            }
            const redemption = await (0, redemption_service_1.redeemCatalogItem)(tenantFilter.orgId, userId, catalogItemId, shippingAddress);
            return (0, utils_1.successResponse)(res, { redemption }, 'Points redeemed successfully', 201);
        }
        else if (type === 'cash') {
            if (!points || points <= 0) {
                return (0, utils_1.errorResponse)(res, 'Valid points amount is required', 400);
            }
            const redemption = await (0, redemption_service_1.redeemPointsForCash)(tenantFilter.orgId, userId, points);
            return (0, utils_1.successResponse)(res, { redemption }, 'Points redeemed for cash successfully', 201);
        }
        else {
            return (0, utils_1.errorResponse)(res, 'Invalid redemption type', 400);
        }
    }
    catch (error) {
        return (0, utils_1.errorResponse)(res, error.message, 400);
    }
}
/**
 * GET /api/redemption/history
 * Get redemption history
 */
async function getHistory(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId, status, page = 1, limit = 50 } = req.query;
    const targetUserId = userId || req.user.userId;
    const query = {
        orgId: tenantFilter.orgId,
        customerId: targetUserId,
    };
    if (status)
        query.status = status;
    const skip = (Number(page) - 1) * Number(limit);
    // Import model here to avoid circular dependency
    const RedemptionTransaction = (await Promise.resolve().then(() => __importStar(require('../models/RedemptionTransaction')))).default;
    const redemptions = await RedemptionTransaction.find(query)
        .populate('catalogItemId', 'name description pointsRequired')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await RedemptionTransaction.countDocuments(query);
    return (0, utils_1.successResponse)(res, {
        redemptions,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}
//# sourceMappingURL=redemption.controller.js.map