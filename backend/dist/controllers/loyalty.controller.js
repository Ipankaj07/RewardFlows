"use strict";
/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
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
 * Get loyalty points balance for user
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
    // Calculate current balance from transactions
    const currentBalance = await (0, redemption_service_1.getLoyaltyBalance)(tenantFilter.orgId.toString(), targetUserId);
    // Get points statistics
    const targetUserObjectId = new mongoose_1.default.Types.ObjectId(targetUserId);
    const [earnedResult, redeemedResult] = await Promise.all([
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: tenantFilter.orgId,
                    customerId: targetUserObjectId,
                    type: 'EARNED',
                },
            },
            { $group: { _id: null, total: { $sum: '$points' } } },
        ]),
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: tenantFilter.orgId,
                    customerId: targetUserObjectId,
                    type: 'REDEEMED',
                },
            },
            { $group: { _id: null, total: { $sum: '$points' } } },
        ]),
    ]);
    const totalEarned = earnedResult[0]?.total || 0;
    const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);
    return (0, utils_1.successResponse)(res, {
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
 * Get loyalty transaction history for user
 */
async function getHistory(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query;
    const targetUserId = userId || req.user.userId;
    const targetUserObjectId = new mongoose_1.default.Types.ObjectId(targetUserId);
    const query = {
        orgId: tenantFilter.orgId,
        customerId: targetUserObjectId,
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
    const transactions = await LoyaltyTransaction_1.default.find(query)
        .populate('purchaseId', 'invoiceNumber totalAmount')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await LoyaltyTransaction_1.default.countDocuments(query);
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