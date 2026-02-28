"use strict";
/**
 * Authentication Utilities
 * JWT token generation, verification, and password hashing
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.comparePassword = comparePassword;
exports.generateToken = generateToken;
exports.verifyToken = verifyToken;
exports.extractToken = extractToken;
exports.generateAuthCookie = generateAuthCookie;
exports.clearAuthCookie = clearAuthCookie;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
// ─── Password Hashing ────────────────────────────────────────────────────────
const SALT_ROUNDS = 10;
/**
 * Hash a plain text password
 */
async function hashPassword(password) {
    return bcryptjs_1.default.hash(password, SALT_ROUNDS);
}
/**
 * Compare plain text password with hash
 */
async function comparePassword(password, hash) {
    return bcryptjs_1.default.compare(password, hash);
}
// ─── JWT Token Management ────────────────────────────────────────────────────
/**
 * Generate JWT token
 */
function generateToken(payload) {
    const options = {
        expiresIn: config_1.config.jwtExpiresIn,
    };
    return jsonwebtoken_1.default.sign(payload, config_1.config.jwtSecret, options);
}
/**
 * Verify and decode JWT token
 */
function verifyToken(token) {
    try {
        return jsonwebtoken_1.default.verify(token, config_1.config.jwtSecret);
    }
    catch {
        return null;
    }
}
/**
 * Extract token from Authorization header or cookies
 */
function extractToken(authHeader, cookieHeader) {
    // Check Authorization header (Bearer token)
    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.slice(7);
    }
    // Check cookies
    if (cookieHeader) {
        const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
            const [key, value] = cookie.trim().split('=');
            acc[key] = value;
            return acc;
        }, {});
        if (cookies.rewardflow_token) {
            return cookies.rewardflow_token;
        }
    }
    return null;
}
// ─── Cookie Management ───────────────────────────────────────────────────────
/**
 * Generate HTTP cookie string for authentication
 */
function generateAuthCookie(token) {
    const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
    const secure = config_1.config.env === 'production' ? '; Secure' : '';
    return `rewardflow_token=${token}; Path=/; HttpOnly; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}
/**
 * Generate cookie string to clear authentication
 */
function clearAuthCookie() {
    return 'rewardflow_token=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax';
}
//# sourceMappingURL=auth.js.map