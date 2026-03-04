"use strict";
/**
 * Users Controller
 * Handles user management endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.listUsers = listUsers;
exports.getUserById = getUserById;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const mongoose_1 = __importDefault(require("mongoose"));
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const CommissionTransaction_1 = __importDefault(require("../models/CommissionTransaction"));
const LoyaltyTransaction_1 = __importDefault(require("../models/LoyaltyTransaction"));
const User_1 = __importDefault(require("../models/User"));
const utils_1 = require("../utils");
const auth_1 = require("../utils/auth");
/**
 * POST /api/users
 * Create new user (Admin only)
 */
async function createUser(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const body = req.body;
    // Check if user exists in organization by mobile
    const existingUserByMobile = await User_1.default.findOne({
        ...tenantFilter,
        mobile: body.mobile,
    });
    if (existingUserByMobile) {
        return (0, utils_1.errorResponse)(res, 'Mobile number already exists in organization', 409);
    }
    // Check if user exists in organization by email (if provided)
    if (body.email) {
        const existingUserByEmail = await User_1.default.findOne({
            ...tenantFilter,
            email: body.email,
        });
        if (existingUserByEmail) {
            return (0, utils_1.errorResponse)(res, 'Email already exists in organization', 409);
        }
    }
    // Create user
    const hashedPassword = await (0, auth_1.hashPassword)(body.password);
    const user = await User_1.default.create({
        orgId: tenantFilter.orgId,
        mobile: body.mobile,
        email: body.email,
        password: hashedPassword,
        firstName: body.firstName,
        lastName: body.lastName,
        role: body.role,
        consultantLevel: body.consultantLevel,
        referredBy: body.referredBy,
        isActive: true,
    });
    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;
    return (0, utils_1.successResponse)(res, { user: userResponse }, 'User created successfully', 201);
}
/**
 * GET /api/users
 * List users in organization (Admin only)
 */
async function listUsers(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { role, search, page = 1, limit = 50 } = req.query;
    // Build query
    const query = { ...tenantFilter };
    if (role) {
        query.role = role;
    }
    if (search) {
        query.$or = [
            { firstName: { $regex: search, $options: 'i' } },
            { lastName: { $regex: search, $options: 'i' } },
            { mobile: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }
    // Execute query with pagination
    const skip = (Number(page) - 1) * Number(limit);
    const users = await User_1.default.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean();
    const total = await User_1.default.countDocuments(query);
    // Aggregate commission balances and loyalty points per user
    if (users.length > 0) {
        const orgObjectId = new mongoose_1.default.Types.ObjectId(tenantFilter.orgId);
        const userIds = users.map((u) => u._id);
        const [commissions, loyalties] = await Promise.all([
            CommissionTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, consultantId: { $in: userIds } } },
                { $group: { _id: '$consultantId', balance: { $sum: '$amount' } } },
            ]),
            LoyaltyTransaction_1.default.aggregate([
                { $match: { orgId: orgObjectId, customerId: { $in: userIds } } },
                { $group: { _id: '$customerId', points: { $sum: '$points' } } },
            ]),
        ]);
        const commissionMap = {};
        for (const c of commissions) {
            commissionMap[c._id.toString()] = Math.max(0, c.balance);
        }
        const loyaltyMap = {};
        for (const l of loyalties) {
            loyaltyMap[l._id.toString()] = Math.max(0, l.points);
        }
        const enrichedUsers = users.map((u) => ({
            ...u,
            commissionBalance: commissionMap[u._id.toString()] ?? 0,
            loyaltyPoints: loyaltyMap[u._id.toString()] ?? 0,
        }));
        return (0, utils_1.successResponse)(res, {
            users: enrichedUsers,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit)),
            },
        });
    }
    return (0, utils_1.successResponse)(res, {
        users,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit)),
        },
    });
}
/**
 * GET /api/users/:id
 * Get user by ID
 */
async function getUserById(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const user = await User_1.default.findOne({ ...tenantFilter, _id: id })
        .select('-password')
        .lean();
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    return (0, utils_1.successResponse)(res, { user });
}
/**
 * PUT /api/users/:id
 * Update user
 */
async function updateUser(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    const updates = req.body;
    // Don't allow password update through this endpoint
    delete updates.password;
    delete updates.orgId;
    const user = await User_1.default.findOneAndUpdate({ ...tenantFilter, _id: id }, { $set: updates }, { new: true, runValidators: true }).select('-password');
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    return (0, utils_1.successResponse)(res, { user }, 'User updated successfully');
}
/**
 * DELETE /api/users/:id
 * Deactivate user (soft delete)
 */
async function deleteUser(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    const { id } = req.params;
    // Don't allow deleting yourself
    if (id === req.user.userId) {
        return (0, utils_1.errorResponse)(res, 'Cannot deactivate your own account', 400);
    }
    const user = await User_1.default.findOneAndUpdate({ ...tenantFilter, _id: id }, { $set: { isActive: false } }, { new: true }).select('-password');
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    return (0, utils_1.successResponse)(res, { user }, 'User deactivated successfully');
}
//# sourceMappingURL=users.controller.js.map