"use strict";
/**
 * Dashboard Controller
 * Handles dashboard statistics endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = getDashboardStats;
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const CommissionTransaction_1 = __importDefault(require("../models/CommissionTransaction"));
const LoyaltyTransaction_1 = __importDefault(require("../models/LoyaltyTransaction"));
const Product_1 = __importDefault(require("../models/Product"));
const Purchase_1 = __importDefault(require("../models/Purchase"));
const User_1 = __importDefault(require("../models/User"));
const utils_1 = require("../utils");
/**
 * GET /api/dashboard/stats
 * Get dashboard statistics for charts and overview
 */
async function getDashboardStats(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const orgId = tenantFilter.orgId;
    // Get current date info for weekly/monthly calculations
    const now = new Date();
    // Get start of current week (Monday)
    const startOfWeek = new Date(now);
    const dayOfWeek = startOfWeek.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Adjust so Monday is start
    startOfWeek.setDate(startOfWeek.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);
    // Last week for comparison
    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
    const endOfLastWeek = new Date(startOfWeek);
    endOfLastWeek.setMilliseconds(-1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(startOfMonth);
    endOfLastMonth.setMilliseconds(-1);
    const startOf6MonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    // Parallel queries for efficiency
    const [purchaseStats, lastMonthPurchaseStats, productCount, userCounts, weeklyPurchases, lastWeekPurchases, monthlyPurchases, totalCommissions, lastMonthCommissions, totalLoyaltyPoints, lastMonthLoyaltyPoints,] = await Promise.all([
        // Total purchase stats (current month)
        Purchase_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    createdAt: { $gte: startOfMonth },
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$total' },
                    count: { $sum: 1 },
                },
            },
        ]),
        // Last month purchase stats (for comparison)
        Purchase_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$total' },
                    count: { $sum: 1 },
                },
            },
        ]),
        // Product count
        Product_1.default.countDocuments({ ...tenantFilter, isActive: true }),
        // User counts by role
        User_1.default.aggregate([
            { $match: { orgId: new mongoose_1.default.Types.ObjectId(orgId) } },
            {
                $group: {
                    _id: '$role',
                    count: { $sum: 1 },
                },
            },
        ]),
        // Weekly sales (this week grouped by day of week)
        Purchase_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    createdAt: { $gte: startOfWeek },
                },
            },
            {
                $group: {
                    _id: { $dayOfWeek: '$createdAt' },
                    total: { $sum: '$total' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]),
        // Last week purchases (for trend calculation)
        Purchase_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    createdAt: { $gte: startOfLastWeek, $lte: endOfLastWeek },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$total' },
                    count: { $sum: 1 },
                },
            },
        ]),
        // Monthly revenue (last 6 months)
        Purchase_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    createdAt: { $gte: startOf6MonthsAgo },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                    },
                    total: { $sum: '$total' },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),
        // Total commissions earned (current month)
        CommissionTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    type: { $in: ['PURCHASE_COMMISSION', 'REFERRAL_BONUS', 'EARNED'] },
                    createdAt: { $gte: startOfMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$amount' },
                },
            },
        ]),
        // Last month commissions (for trend)
        CommissionTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    type: { $in: ['PURCHASE_COMMISSION', 'REFERRAL_BONUS', 'EARNED'] },
                    createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$amount' },
                },
            },
        ]),
        // Total loyalty points earned (current month)
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    type: 'EARNED',
                    createdAt: { $gte: startOfMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$points' },
                },
            },
        ]),
        // Last month loyalty points (for trend)
        LoyaltyTransaction_1.default.aggregate([
            {
                $match: {
                    orgId: new mongoose_1.default.Types.ObjectId(orgId),
                    type: 'EARNED',
                    createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                },
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$points' },
                },
            },
        ]),
    ]);
    // Process user counts
    const userCountMap = {};
    let totalUsers = 0;
    for (const item of userCounts) {
        userCountMap[item._id] = item.count;
        totalUsers += item.count;
    }
    const customerCount = userCountMap['CUSTOMER'] || 0;
    const consultantCount = userCountMap['CONSULTANT'] || 0;
    const adminCount = userCountMap['ADMIN'] || 0;
    // Process weekly sales - order from Mon to Sun
    const dayOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    // MongoDB dayOfWeek: 1=Sun, 2=Mon, 3=Tue, 4=Wed, 5=Thu, 6=Fri, 7=Sat
    const mongoDayToIndex = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 1: 6 };
    const weeklySalesMap = {};
    for (const item of weeklyPurchases) {
        const dayIndex = mongoDayToIndex[item._id];
        if (dayIndex !== undefined) {
            weeklySalesMap[dayIndex] = item.total;
        }
    }
    const weeklySales = dayOrder.map((label, idx) => ({
        label,
        value: weeklySalesMap[idx] || 0,
    }));
    // Calculate trends (percentage change)
    const currentRevenue = purchaseStats[0]?.totalRevenue || 0;
    const lastMonthRevenue = lastMonthPurchaseStats[0]?.totalRevenue || 0;
    const revenueTrend = lastMonthRevenue > 0
        ? Math.round(((currentRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 * 10) / 10
        : currentRevenue > 0 ? 100 : 0;
    const currentPurchases = purchaseStats[0]?.count || 0;
    const lastMonthPurchases = lastMonthPurchaseStats[0]?.count || 0;
    const purchaseTrend = lastMonthPurchases > 0
        ? Math.round(((currentPurchases - lastMonthPurchases) / lastMonthPurchases) * 100 * 10) / 10
        : currentPurchases > 0 ? 100 : 0;
    const currentCommission = totalCommissions[0]?.total || 0;
    const lastCommission = lastMonthCommissions[0]?.total || 0;
    const commissionTrend = lastCommission > 0
        ? Math.round(((currentCommission - lastCommission) / lastCommission) * 100 * 10) / 10
        : currentCommission > 0 ? 100 : 0;
    const currentLoyalty = totalLoyaltyPoints[0]?.total || 0;
    const lastLoyalty = lastMonthLoyaltyPoints[0]?.total || 0;
    const loyaltyTrend = lastLoyalty > 0
        ? Math.round(((currentLoyalty - lastLoyalty) / lastLoyalty) * 100 * 10) / 10
        : currentLoyalty > 0 ? 100 : 0;
    // Process monthly revenue
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenue = [];
    // Fill last 6 months
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const found = monthlyPurchases.find((p) => p._id.year === year && p._id.month === month);
        monthlyRevenue.push({
            label: monthNames[d.getMonth()],
            value: found?.total || 0,
        });
    }
    // User distribution for pie chart
    const userDistribution = [
        { label: 'Customers', value: customerCount, color: '#6366f1' },
        { label: 'Consultants', value: consultantCount, color: '#22c55e' },
        { label: 'Admins', value: adminCount, color: '#f97316' },
    ];
    // Get all-time totals for platform stats
    const allTimePurchases = await Purchase_1.default.aggregate([
        { $match: { orgId: new mongoose_1.default.Types.ObjectId(orgId) } },
        { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]);
    const allTimeCommissions = await CommissionTransaction_1.default.aggregate([
        {
            $match: {
                orgId: new mongoose_1.default.Types.ObjectId(orgId),
                type: { $in: ['PURCHASE_COMMISSION', 'REFERRAL_BONUS', 'EARNED'] },
            }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const allTimeLoyalty = await LoyaltyTransaction_1.default.aggregate([
        {
            $match: {
                orgId: new mongoose_1.default.Types.ObjectId(orgId),
                type: 'EARNED',
            }
        },
        { $group: { _id: null, total: { $sum: '$points' } } },
    ]);
    // Get recent purchases (last 5)
    const recentPurchasesRaw = await Purchase_1.default.find({ orgId: new mongoose_1.default.Types.ObjectId(orgId) })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('customerId', 'firstName lastName')
        .lean();
    const recentPurchases = recentPurchasesRaw.map((p) => ({
        _id: p._id.toString(),
        total: p.total || 0,
        createdAt: p.createdAt?.toISOString?.() || new Date().toISOString(),
        customerName: p.customerId ? `${p.customerId.firstName || ''} ${p.customerId.lastName || ''}`.trim() : 'Unknown',
        productCount: p.items?.length || 0,
    }));
    const stats = {
        totalRevenue: allTimePurchases[0]?.total || 0,
        totalCommissions: allTimeCommissions[0]?.total || 0,
        totalLoyaltyPoints: allTimeLoyalty[0]?.total || 0,
        purchaseCount: allTimePurchases[0]?.count || 0,
        productCount,
        userCount: totalUsers,
        customerCount,
        consultantCount,
        adminCount,
        weeklySales,
        monthlyRevenue,
        userDistribution,
        revenueTrend,
        commissionTrend,
        loyaltyTrend,
        purchaseTrend,
        // Platform totals (all-time) for admin dashboard
        totalPlatformCommission: allTimeCommissions[0]?.total || 0,
        totalPlatformLoyalty: allTimeLoyalty[0]?.total || 0,
        // Recent purchases
        recentPurchases,
        recentPurchaseTotal: currentRevenue,
        salesTarget: 100000,
        customerTarget: 50,
        productTarget: 100,
    };
    return (0, utils_1.successResponse)(res, { stats });
}
//# sourceMappingURL=dashboard.controller.js.map