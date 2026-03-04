"use strict";
/**
 * Commission Controller
 * Handles commission balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all consultants
 * - ADMIN (with userId): That specific consultant's data
 * - CONSULTANT: Own data only (userId param is ignored)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBalance = getBalance;
exports.getHistory = getHistory;
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const CommissionTransaction_1 = __importDefault(require("../models/CommissionTransaction"));
const User_1 = __importDefault(require("../models/User"));
const purchase_service_1 = require("../services/purchase.service");
const utils_1 = require("../utils");
/**
 * GET /api/commission/balance
 * Get commission balance (platform-wide for admin, own for consultant)
 */
async function getBalance(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId } = req.query;
    const userRole = req.user.role;
    // ── Admin Platform-Wide View ─────────────────────────────────────────────
    if (userRole === 'ADMIN' && !userId) {
        const orgObjectId = new mongoose_1.default.Types.ObjectId(tenantFilter.orgId);
        const [earnedResult, paidOutResult] = await Promise.all([
            CommissionTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, type: 'EARNED' } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
            CommissionTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, type: 'PAID_OUT' } },
                { $group: { _id: null, total: { $sum: '$amount' } } },
            ]),
        ]);
        const totalEarned = earnedResult[0]?.total || 0;
        const totalPaidOut = Math.abs(paidOutResult[0]?.total || 0);
        const availableBalance = totalEarned - totalPaidOut;
        return (0, utils_1.successResponse)(res, {
            platform: true,
            balance: {
                available: availableBalance,
                pending: 0,
                total: totalEarned,
            },
            totalPaidOut,
        });
    }
    // ── Single Consultant / Admin Viewing Specific User ──────────────────────
    // Consultants can only view their own data; ignore userId param
    const targetUserId = userRole === 'ADMIN' ? userId : req.user.userId;
    const user = await User_1.default.findOne({
        ...tenantFilter,
        _id: targetUserId,
    })
        .select('firstName lastName email')
        .lean();
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    const targetObjectId = new mongoose_1.default.Types.ObjectId(targetUserId);
    const orgObjectId = new mongoose_1.default.Types.ObjectId(tenantFilter.orgId);
    const [availableBalance, earnedResult, paidOutResult] = await Promise.all([
        (0, purchase_service_1.getCommissionBalance)(tenantFilter.orgId.toString(), targetUserId),
        CommissionTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: orgObjectId,
                    consultantId: targetObjectId,
                    type: 'EARNED',
                },
            },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        CommissionTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: orgObjectId,
                    consultantId: targetObjectId,
                    type: 'PAID_OUT',
                },
            },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
    ]);
    const totalEarned = earnedResult[0]?.total || 0;
    const totalPaidOut = Math.abs(paidOutResult[0]?.total || 0);
    return (0, utils_1.successResponse)(res, {
        platform: false,
        user: {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
        },
        balance: {
            available: availableBalance,
            pending: 0,
            total: totalEarned,
        },
        totalPaidOut,
    });
}
/**
 * GET /api/commission/history
 * Get commission transaction history
 *
 * - ADMIN (no userId): All transactions across all consultants
 * - ADMIN (with userId): That consultant's transactions
 * - CONSULTANT: Own transactions only
 */
async function getHistory(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query;
    const userRole = req.user.role;
    const query = {
        orgId: tenantFilter.orgId,
    };
    if (userRole === 'ADMIN') {
        // Admin can optionally filter by a specific consultant
        if (userId) {
            query.consultantId = new mongoose_1.default.Types.ObjectId(userId);
        }
        // No userId → admin sees all transactions (no consultantId filter)
    }
    else {
        // Consultants see only their own transactions
        query.consultantId = new mongoose_1.default.Types.ObjectId(req.user.userId);
    }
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
    const [commissions, total] = await Promise.all([
        CommissionTransaction_1.default.find(query)
            .populate('purchaseId', 'invoiceNumber totalAmount')
            .populate('consultantId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean(),
        CommissionTransaction_1.default.countDocuments(query),
    ]);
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