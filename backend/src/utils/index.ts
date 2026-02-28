/**
 * Utility Functions
 * Common helper functions used across the application
 */

import { Response } from 'express';
import { ApiResponse } from '../types';

// ─── API Response Helpers ────────────────────────────────────────────────────

/**
 * Send standardized success response
 */
export function successResponse<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200
): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return res.status(statusCode).json(response);
}

/**
 * Send standardized error response
 */
export function errorResponse(
  res: Response,
  error: string,
  statusCode: number = 400
): Response {
  const response: ApiResponse = {
    success: false,
    error,
  };
  return res.status(statusCode).json(response);
}

// ─── Custom Error Class ──────────────────────────────────────────────────────

/**
 * Application error with HTTP status code
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// ─── Math Utilities ──────────────────────────────────────────────────────────

/**
 * Round number to 2 decimal places (for currency)
 */
export function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate percentage of a number
 */
export function calculatePercentage(amount: number, percentage: number): number {
  return roundToTwo((amount * percentage) / 100);
}

// ─── String Utilities ────────────────────────────────────────────────────────

/**
 * Generate unique invoice number
 */
export function generateInvoiceNumber(prefix: string, number: number): string {
  return `${prefix}-${String(number).padStart(6, '0')}`;
}

/**
 * Generate random alphanumeric string
 */
export function generateRandomString(length: number = 16): string {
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
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// ─── Validation Utilities ────────────────────────────────────────────────────

/**
 * Check if string is valid MongoDB ObjectId
 */
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

/**
 * Check if value is non-empty
 */
export function isNotEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

// ─── Date Utilities ──────────────────────────────────────────────────────────

/**
 * Get start and end of day for a date
 */
export function getDayBounds(date: Date): { start: Date; end: Date } {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
}

/**
 * Get date range for last N days
 */
export function getLastNDays(days: number): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}
