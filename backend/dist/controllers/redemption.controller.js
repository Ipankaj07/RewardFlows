"use strict";
/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 *
 * Role-based logic:
 * - ADMIN: Can redeem on behalf of any user (via targetUserId in body)
 * - ADMIN (no userId in history): See all platform redemptions
 * - ADMIN (with userId in history): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only; can redeem for themselves
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCatalog = getCatalog;
exports.redeem = redeem;
exports.getHistory = getHistory;
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const RedemptionCatalog_1 = __importDefault(require("../models/RedemptionCatalog"));
const RedemptionTransaction_1 = __importDefault(require("../models/RedemptionTransaction"));
const redemption_service_1 = require("../services/redemption.service");
const utils_1 = require("../utils");
/**
 * GET /api/redemption/catalog
 * Get redemption catalog (all active items)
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
 *
 * Body:
 * - type: 'catalog' | 'cash'
 * - catalogItemId: string (for catalog redemption)
 * - shippingAddress: object (optional, for catalog)
 * - points: number (for cash redemption)
 * - targetUserId: string (ADMIN only — redeem on behalf of this user)
 */
async function redeem(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const userRole = req.user.role;
    const { type, catalogItemId, shippingAddress, points, targetUserId } = req.body;
    // Determine who the redemption is for
    let redeemForUserId = req.user.userId;
    if (userRole === 'ADMIN' && targetUserId) {
        redeemForUserId = targetUserId;
    }
    try {
        if (type === 'catalog') {
            if (!catalogItemId) {
                return (0, utils_1.errorResponse)(res, 'Catalog item ID is required', 400);
            }
            const redemption = await (0, redemption_service_1.redeemCatalogItem)(tenantFilter.orgId, redeemForUserId, catalogItemId, shippingAddress);
            return (0, utils_1.successResponse)(res, { redemption }, 'Points redeemed successfully', 201);
        }
        else if (type === 'cash') {
            if (!points || points <= 0) {
                return (0, utils_1.errorResponse)(res, 'Valid points amount is required', 400);
            }
            const redemption = await (0, redemption_service_1.redeemPointsForCash)(tenantFilter.orgId, redeemForUserId, points);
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
 *
 * - ADMIN (no userId): All platform redemptions with user info populated
 * - ADMIN (with userId): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only
 */
async function getHistory(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId, status, page = 1, limit = 50 } = req.query;
    const userRole = req.user.role;
    const query = {
        orgId: tenantFilter.orgId,
    };
    if (userRole === 'ADMIN') {
        // Admin can optionally filter by a specific user
        if (userId) {
            query.customerId = new mongoose_1.default.Types.ObjectId(userId);
        }
        // No userId → admin sees all redemptions (no customerId filter)
    }
    else {
        // Non-admin users see only their own redemptions
        query.customerId = new mongoose_1.default.Types.ObjectId(req.user.userId);
    }
    if (status)
        query.status = status;
    const skip = (Number(page) - 1) * Number(limit);
    const [redemptions, total] = await Promise.all([
        RedemptionTransaction_1.default.find(query)
            .populate('catalogItemId', 'name description pointsRequired')
            .populate('customerId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean(),
        RedemptionTransaction_1.default.countDocuments(query),
    ]);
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