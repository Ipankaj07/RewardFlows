"use strict";
/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all customers
 * - ADMIN (with userId): That specific user's data
 * - CONSULTANT/CUSTOMER: Own data only (userId param is ignored)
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
const LoyaltyTransaction_1 = __importDefault(require("../models/LoyaltyTransaction"));
const User_1 = __importDefault(require("../models/User"));
const redemption_service_1 = require("../services/redemption.service");
const utils_1 = require("../utils");
/**
 * GET /api/loyalty/balance
 * Get loyalty points balance (platform-wide for admin, own for others)
 */
async function getBalance(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId } = req.query;
    const userRole = req.user.role;
    // ── Admin Platform-Wide View ─────────────────────────────────────────────
    if (userRole === 'ADMIN' && !userId) {
        const orgObjectId = new mongoose_1.default.Types.ObjectId(tenantFilter.orgId);
        const [earnedResult, redeemedResult] = await Promise.all([
            LoyaltyTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, type: 'EARNED' } },
                { $group: { _id: null, total: { $sum: '$points' } } },
            ]),
            LoyaltyTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, type: 'REDEEMED' } },
                { $group: { _id: null, total: { $sum: '$points' } } },
            ]),
        ]);
        const totalEarned = earnedResult[0]?.total || 0;
        const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);
        const currentBalance = totalEarned - totalRedeemed;
        return (0, utils_1.successResponse)(res, {
            platform: true,
            balance: {
                current: currentBalance,
                totalEarned,
                totalRedeemed,
            },
        });
    }
    // ── Single User / Admin Viewing Specific User ────────────────────────────
    // Non-admin users can only view their own data; ignore userId param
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
    const [currentBalance, earnedResult, redeemedResult] = await Promise.all([
        (0, redemption_service_1.getLoyaltyBalance)(tenantFilter.orgId.toString(), targetUserId),
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: orgObjectId,
                    customerId: targetObjectId,
                    type: 'EARNED',
                },
            },
            { $group: { _id: null, total: { $sum: '$points' } } },
        ]),
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: orgObjectId,
                    customerId: targetObjectId,
                    type: 'REDEEMED',
                },
            },
            { $group: { _id: null, total: { $sum: '$points' } } },
        ]),
    ]);
    const totalEarned = earnedResult[0]?.total || 0;
    const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);
    return (0, utils_1.successResponse)(res, {
        platform: false,
        user: {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
        },
        balance: {
            current: currentBalance,
            totalEarned,
            totalRedeemed,
        },
    });
}
/**
 * GET /api/loyalty/history
 * Get loyalty transaction history
 *
 * - ADMIN (no userId): All transactions across all users
 * - ADMIN (with userId): That user's transactions
 * - CONSULTANT/CUSTOMER: Own transactions only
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
        // Admin can optionally filter by a specific user
        if (userId) {
            query.customerId = new mongoose_1.default.Types.ObjectId(userId);
        }
        // No userId → admin sees all transactions (no customerId filter)
    }
    else {
        // Non-admin users see only their own transactions
        query.customerId = new mongoose_1.default.Types.ObjectId(req.user.userId);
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
    const [transactions, total] = await Promise.all([
        LoyaltyTransaction_1.default.find(query)
            .populate('purchaseId', 'invoiceNumber totalAmount')
            .populate('customerId', 'firstName lastName email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean(),
        LoyaltyTransaction_1.default.countDocuments(query),
    ]);
    return (0, utils_1.successResponse)(res, {
        transactions,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}
//# sourceMappingURL=loyalty.controller.js.map