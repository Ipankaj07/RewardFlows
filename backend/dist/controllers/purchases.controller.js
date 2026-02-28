"use strict";
/**
 * Purchases Controller
 * Handles purchase transaction endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.create = create;
exports.list = list;
exports.getById = getById;
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const Purchase_1 = __importDefault(require("../models/Purchase"));
const purchase_service_1 = require("../services/purchase.service");
const utils_1 = require("../utils");
/**
 * POST /api/purchases
 * Create new purchase
 */
async function create(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const body = req.body;
    // Check idempotency
    const existingPurchase = await Purchase_1.default.findOne({
        ...tenantFilter,
        idempotencyKey: body.idempotencyKey,
    });
    if (existingPurchase) {
        return (0, utils_1.successResponse)(res, { purchase: existingPurchase }, 'Purchase already exists (idempotent)', 200);
    }
    const purchase = await (0, purchase_service_1.createPurchase)(tenantFilter.orgId, body.customerId, body.consultantId, body.items, body.idempotencyKey);
    return (0, utils_1.successResponse)(res, { purchase }, 'Purchase created successfully', 201);
}
/**
 * GET /api/purchases
 * List purchases
 */
async function list(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { customerId, consultantId, status, startDate, endDate, page = 1, limit = 50, } = req.query;
    const query = { ...tenantFilter };
    if (customerId)
        query.customerId = customerId;
    if (consultantId)
        query.consultantId = consultantId;
    if (status)
        query.status = status;
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate)
            query.createdAt.$gte = new Date(startDate);
        if (endDate)
            query.createdAt.$lte = new Date(endDate);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const purchases = await Purchase_1.default.find(query)
        .populate('customerId', 'firstName lastName mobile email')
        .populate('consultantId', 'firstName lastName mobile email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await Purchase_1.default.countDocuments(query);
    return (0, utils_1.successResponse)(res, {
        purchases,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}
/**
 * GET /api/purchases/:id
 * Get purchase by ID
 */
async function getById(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const purchase = await Purchase_1.default.findOne({ ...tenantFilter, _id: id })
        .populate('customerId', 'firstName lastName mobile email')
        .populate('consultantId', 'firstName lastName mobile email')
        .lean();
    if (!purchase) {
        return (0, utils_1.errorResponse)(res, 'Purchase not found', 404);
    }
    return (0, utils_1.successResponse)(res, { purchase });
}
//# sourceMappingURL=purchases.controller.js.map