"use strict";
/**
 * Utility Functions
 * Common helper functions used across the application
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.successResponse = successResponse;
exports.errorResponse = errorResponse;
exports.roundToTwo = roundToTwo;
exports.calculatePercentage = calculatePercentage;
exports.generateInvoiceNumber = generateInvoiceNumber;
exports.generateRandomString = generateRandomString;
exports.slugify = slugify;
exports.isValidObjectId = isValidObjectId;
exports.isNotEmpty = isNotEmpty;
exports.getDayBounds = getDayBounds;
exports.getLastNDays = getLastNDays;
// ─── API Response Helpers ────────────────────────────────────────────────────
/**
 * Send standardized success response
 */
function successResponse(res, data, message, statusCode = 200) {
    const response = {
        success: true,
        data,
        message,
    };
    return res.status(statusCode).json(response);
}
/**
 * Send standardized error response
 */
function errorResponse(res, error, statusCode = 400) {
    const response = {
        success: false,
        error,
    };
    return res.status(statusCode).json(response);
}
// ─── Custom Error Class ──────────────────────────────────────────────────────
/**
 * Application error with HTTP status code
 */
class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
// ─── Math Utilities ──────────────────────────────────────────────────────────
/**
 * Round number to 2 decimal places (for currency)
 */
function roundToTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
}
/**
 * Calculate percentage of a number
 */
function calculatePercentage(amount, percentage) {
    return roundToTwo((amount * percentage) / 100);
}
// ─── String Utilities ────────────────────────────────────────────────────────
/**
 * Generate unique invoice number
 */
function generateInvoiceNumber(prefix, number) {
    return `${prefix}-${String(number).padStart(6, '0')}`;
}
/**
 * Generate random alphanumeric string
 */
function generateRandomString(length = 16) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}
/**
 * Generate URL-safe slug from string
 */
function slugify(str) {
    return str
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}
// ─── Validation Utilities ────────────────────────────────────────────────────
/**
 * Check if string is valid MongoDB ObjectId
 */
function isValidObjectId(id) {
    return /^[0-9a-fA-F]{24}$/.test(id);
}
/**
 * Check if value is non-empty
 */
function isNotEmpty(value) {
    if (value === undefined || value === null)
        return false;
    if (typeof value === 'string')
        return value.trim().length > 0;
    if (Array.isArray(value))
        return value.length > 0;
    if (typeof value === 'object')
        return Object.keys(value).length > 0;
    return true;
}
// ─── Date Utilities ──────────────────────────────────────────────────────────
/**
 * Get start and end of day for a date
 */
function getDayBounds(date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return { start, end };
}
/**
 * Get date range for last N days
 */
function getLastNDays(days) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);
    start.setHours(0, 0, 0, 0);
    return { start, end };
}
//# sourceMappingURL=index.js.map