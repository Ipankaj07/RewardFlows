/**
 * Utility Functions
 * Common helper functions used across the application
 */
import { Response } from 'express';
/**
 * Send standardized success response
 */
export declare function successResponse<T>(res: Response, data: T, message?: string, statusCode?: number): Response;
/**
 * Send standardized error response
 */
export declare function errorResponse(res: Response, error: string, statusCode?: number): Response;
/**
 * Application error with HTTP status code
 */
export declare class AppError extends Error {
    statusCode: number;
    isOperational: boolean;
    constructor(message: string, statusCode?: number);
}
/**
 * Round number to 2 decimal places (for currency)
 */
export declare function roundToTwo(num: number): number;
/**
 * Calculate percentage of a number
 */
export declare function calculatePercentage(amount: number, percentage: number): number;
/**
 * Generate unique invoice number
 */
export declare function generateInvoiceNumber(prefix: string, number: number): string;
/**
 * Generate random alphanumeric string
 */
export declare function generateRandomString(length?: number): string;
/**
 * Generate URL-safe slug from string
 */
export declare function slugify(str: string): string;
/**
 * Check if string is valid MongoDB ObjectId
 */
export declare function isValidObjectId(id: string): boolean;
/**
 * Check if value is non-empty
 */
export declare function isNotEmpty(value: unknown): boolean;
/**
 * Get start and end of day for a date
 */
export declare function getDayBounds(date: Date): {
    start: Date;
    end: Date;
};
/**
 * Get date range for last N days
 */
export declare function getLastNDays(days: number): {
    start: Date;
    end: Date;
};
//# sourceMappingURL=index.d.ts.map