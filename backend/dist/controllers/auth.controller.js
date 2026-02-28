"use strict";
/**
 * Auth Controller
 * Handles authentication endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.register = register;
exports.logout = logout;
exports.getCurrentUser = getCurrentUser;
const database_1 = require("../config/database");
const Organization_1 = __importDefault(require("../models/Organization"));
const User_1 = __importDefault(require("../models/User"));
const utils_1 = require("../utils");
const auth_1 = require("../utils/auth");
/**
 * POST /api/auth/login
 */
async function login(req, res) {
    await (0, database_1.connectDB)();
    const { mobile, email, password } = req.body;
    // Find user by mobile or email
    let user;
    if (mobile) {
        user = await User_1.default.findOne({ mobile }).select('+password').lean();
    }
    else if (email) {
        user = await User_1.default.findOne({ email }).select('+password').lean();
    }
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'Invalid credentials', 401);
    }
    if (!user.isActive) {
        return (0, utils_1.errorResponse)(res, 'Account is inactive', 403);
    }
    const isPasswordValid = await (0, auth_1.comparePassword)(password, user.password);
    if (!isPasswordValid) {
        return (0, utils_1.errorResponse)(res, 'Invalid credentials', 401);
    }
    // Update last login
    await User_1.default.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });
    // Get organization
    const organization = await Organization_1.default.findById(user.orgId).lean();
    if (!organization) {
        return (0, utils_1.errorResponse)(res, 'Organization not found', 404);
    }
    if (!organization.isActive) {
        return (0, utils_1.errorResponse)(res, 'Organization is inactive', 403);
    }
    // Generate token
    const token = (0, auth_1.generateToken)({
        userId: user._id.toString(),
        orgId: user.orgId.toString(),
        role: user.role,
        email: user.email || '',
    });
    // Set cookie
    res.setHeader('Set-Cookie', (0, auth_1.generateAuthCookie)(token));
    return (0, utils_1.successResponse)(res, {
        token,
        user: {
            _id: user._id,
            mobile: user.mobile,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            orgId: user.orgId,
            consultantLevel: user.consultantLevel,
        },
        organization: {
            _id: organization._id,
            name: organization.name,
        },
    }, 'Login successful');
}
/**
 * POST /api/auth/register
 */
async function register(req, res) {
    await (0, database_1.connectDB)();
    const { organizationName, mobile, email, password, firstName, lastName } = req.body;
    // Check for existing user by mobile
    const existingUser = await User_1.default.findOne({ mobile });
    if (existingUser) {
        return (0, utils_1.errorResponse)(res, 'Mobile number already registered', 409);
    }
    // Create organization with auto-generated domain
    const domain = (0, utils_1.slugify)(organizationName);
    const organization = await Organization_1.default.create({
        name: organizationName,
        domain,
        isActive: true,
    });
    // Create admin user
    const hashedPassword = await (0, auth_1.hashPassword)(password);
    const user = await User_1.default.create({
        orgId: organization._id,
        mobile,
        email: email || undefined,
        password: hashedPassword,
        firstName,
        lastName,
        role: 'ADMIN',
        isActive: true,
    });
    // Generate token
    const token = (0, auth_1.generateToken)({
        userId: user._id.toString(),
        orgId: organization._id.toString(),
        role: user.role,
        email: user.email || '',
    });
    // Set cookie
    res.setHeader('Set-Cookie', (0, auth_1.generateAuthCookie)(token));
    return (0, utils_1.successResponse)(res, {
        token,
        user: {
            _id: user._id,
            mobile: user.mobile,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            orgId: user.orgId,
        },
        organization: {
            _id: organization._id,
            name: organization.name,
        },
    }, 'Registration successful', 201);
}
/**
 * POST /api/auth/logout
 */
async function logout(_req, res) {
    res.setHeader('Set-Cookie', (0, auth_1.clearAuthCookie)());
    return (0, utils_1.successResponse)(res, null, 'Logged out successfully');
}
/**
 * GET /api/auth/me
 */
async function getCurrentUser(req, res) {
    await (0, database_1.connectDB)();
    const user = await User_1.default.findById(req.user.userId)
        .select('-password')
        .lean();
    if (!user) {
        return (0, utils_1.errorResponse)(res, 'User not found', 404);
    }
    const organization = await Organization_1.default.findById(user.orgId).lean();
    return (0, utils_1.successResponse)(res, {
        user,
        organization: organization
            ? { _id: organization._id, name: organization.name }
            : null,
    });
}
//# sourceMappingURL=auth.controller.js.map