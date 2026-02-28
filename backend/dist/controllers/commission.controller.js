"use strict";
/**
 * Commission Controller
 * Handles commission balance and history endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBalance = getBalance;
exports.getHistory = getHistory;
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const CommissionTransaction_1 = __importDefault(require("../models/CommissionTransaction"));
const User_1 = __importDefault(require("../models/User"));
const purchase_service_1 = require("../services/purchase.service");
const utils_1 = require("../utils");
/**
 * GET /api/commission/balance
 * Get commission balance for user
 */
async function getBalance(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId } = req.query;
    // Use query userId or authenticated user's id
    const targetUserId = userId || req.user.userId;
    // Get user info
    const user = await User_1.default.findOne({
        ...tenantFilter,
        _id: targetUserId,
    })
        .select('firstName lastName email')
        .lean();
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    // Get commission balance using service
    const availableBalance = await (0, purchase_service_1.getCommissionBalance)(tenantFilter.orgId.toString(), targetUserId);
    // Get pending commission total
    const pendingResult = await CommissionTransaction_1.default.aggregate([
        {
            $match: {
                orgId: tenantFilter.orgId,
                consultantId: targetUserId,
                type: 'PENDING',
            },
        },
        {
            $group: {
                _id: null,
                total: { $sum: '$amount' },
            },
        },
    ]);
    const pendingTotal = pendingResult[0]?.total || 0;
    return (0, utils_1.successResponse)(res, {
        user: {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
        },
        balance: {
            available: availableBalance,
            pending: pendingTotal,
            total: availableBalance + pendingTotal,
        },
    });
}
/**
 * GET /api/commission/history
 * Get commission history for user
 */
async function getHistory(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query;
    const targetUserId = userId || req.user.userId;
    const query = {
        orgId: tenantFilter.orgId,
        consultantId: targetUserId,
    };
    if (type)
        query.type = type;
    if (startDate || endDate) {
        query.createdAt = {};
        if (startDate)
            query.createdAt.$gte = new Date(startDate);
        if (endDate)
            query.createdAt.$lte = new Date(endDate);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const commissions = await CommissionTransaction_1.default.find(query)
        .populate('purchaseId', 'invoiceNumber totalAmount')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await CommissionTransaction_1.default.countDocuments(query);
    return (0, utils_1.successResponse)(res, {
        commissions,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}
//# sourceMappingURL=commission.controller.js.map