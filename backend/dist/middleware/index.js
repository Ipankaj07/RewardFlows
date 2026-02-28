"use strict";
/**
 * Express Middleware
 * Authentication, authorization, error handling, and request validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireConsultantOrAdmin = exports.requireAdmin = void 0;
exports.authenticate = authenticate;
exports.requireRole = requireRole;
exports.getTenantFilter = getTenantFilter;
exports.validateBody = validateBody;
exports.validateQuery = validateQuery;
exports.asyncHandler = asyncHandler;
exports.errorHandler = errorHandler;
exports.allowMethods = allowMethods;
exports.requestLogger = requestLogger;
const utils_1 = require("../utils");
const auth_1 = require("../utils/auth");
// ─── Authentication Middleware ───────────────────────────────────────────────
/**
 * Verify JWT token and attach user info to request
 */
function authenticate(req, res, next) {
    try {
        const token = (0, auth_1.extractToken)(req.headers.authorization || '', req.headers.cookie || '');
        if (!token) {
            return (0, utils_1.errorResponse)(res, 'Authentication required', 401);
        }
        const decoded = (0, auth_1.verifyToken)(token);
        if (!decoded) {
            return (0, utils_1.errorResponse)(res, 'Invalid or expired token', 401);
        }
        req.user = decoded;
        next();
    }
    catch (error) {
        console.error('Authentication error:', error);
        return (0, utils_1.errorResponse)(res, 'Authentication failed', 401);
    }
}
// ─── Authorization Middleware ────────────────────────────────────────────────
/**
 * Role-based access control middleware factory
 */
function requireRole(allowedRoles) {
    return (req, res, next) => {
        const userRole = req.user?.role;
        if (!userRole || !allowedRoles.includes(userRole)) {
            return (0, utils_1.errorResponse)(res, `Access denied. Required roles: ${allowedRoles.join(', ')}`, 403);
        }
        next();
    };
}
/**
 * Admin-only access middleware
 */
exports.requireAdmin = requireRole(['ADMIN']);
/**
 * Consultant or Admin access middleware
 */
exports.requireConsultantOrAdmin = requireRole(['ADMIN', 'CONSULTANT']);
// ─── Tenant Isolation ────────────────────────────────────────────────────────
/**
 * Get tenant filter for database queries
 * This is critical for multi-tenant data isolation
 */
function getTenantFilter(req) {
    if (!req.user?.orgId) {
        throw new utils_1.AppError('Organization ID not found in request', 401);
    }
    return { orgId: req.user.orgId };
}
// ─── Validation Middleware ───────────────────────────────────────────────────
/**
 * Validate request body against Zod schema
 */
function validateBody(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errors = result.error.errors
                .map((e) => `${e.path.join('.')}: ${e.message}`)
                .join(', ');
            return (0, utils_1.errorResponse)(res, `Validation failed: ${errors}`, 400);
        }
        req.body = result.data;
        next();
    };
}
/**
 * Validate query parameters against Zod schema
 */
function validateQuery(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.query);
        if (!result.success) {
            const errors = result.error.errors
                .map((e) => `${e.path.join('.')}: ${e.message}`)
                .join(', ');
            return (0, utils_1.errorResponse)(res, `Invalid query parameters: ${errors}`, 400);
        }
        req.query = result.data;
        next();
    };
}
// ─── Error Handling Middleware ───────────────────────────────────────────────
/**
 * Async handler wrapper for catching errors
 */
function asyncHandler(handler) {
    return (req, res, next) => {
        Promise.resolve(handler(req, res, next)).catch(next);
    };
}
/**
 * Global error handler middleware
 */
function errorHandler(err, _req, res, _next) {
    console.error('Error:', err);
    // Handle known error types
    if (err instanceof utils_1.AppError) {
        return (0, utils_1.errorResponse)(res, err.message, err.statusCode);
    }
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        return (0, utils_1.errorResponse)(res, err.message, 400);
    }
    // Mongoose cast error (invalid ObjectId)
    if (err.name === 'CastError') {
        return (0, utils_1.errorResponse)(res, 'Invalid ID format', 400);
    }
    // MongoDB duplicate key error
    if (err.code === 11000) {
        return (0, utils_1.errorResponse)(res, 'Duplicate entry exists', 409);
    }
    // Default to 500 internal server error
    return (0, utils_1.errorResponse)(res, err.message || 'Internal server error', 500);
}
// ─── Request Method Validation ───────────────────────────────────────────────
/**
 * Restrict endpoint to specific HTTP methods
 */
function allowMethods(methods) {
    return (req, res, next) => {
        if (!methods.includes(req.method)) {
            return (0, utils_1.errorResponse)(res, `Method ${req.method} not allowed. Allowed: ${methods.join(', ')}`, 405);
        }
        next();
    };
}
// ─── Request Logging ─────────────────────────────────────────────────────────
/**
 * Simple request logging middleware
 */
function requestLogger(req, _res, next) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
}
//# sourceMappingURL=index.js.map