/**
 * Express Middleware
 * Authentication, authorization, error handling, and request validation
 */

import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AuthenticatedRequest } from '../types';
import { AppError, errorResponse } from '../utils';
import { extractToken, verifyToken } from '../utils/auth';

// ─── Authentication Middleware ───────────────────────────────────────────────

/**
 * Verify JWT token and attach user info to request
 */
export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void | Response {
  try {
    const token = extractToken(
      req.headers.authorization || '',
      req.headers.cookie || ''
    );

    if (!token) {
      return errorResponse(res, 'Authentication required', 401);
    }

    const decoded = verifyToken(token);

    if (!decoded) {
      return errorResponse(res, 'Invalid or expired token', 401);
    }

    req.user = decoded;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return errorResponse(res, 'Authentication failed', 401);
  }
}

// ─── Authorization Middleware ────────────────────────────────────────────────

/**
 * Role-based access control middleware factory
 */
export function requireRole(allowedRoles: string[]) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void | Response => {
    const userRole = req.user?.role;

    if (!userRole || !allowedRoles.includes(userRole)) {
      return errorResponse(
        res,
        `Access denied. Required roles: ${allowedRoles.join(', ')}`,
        403
      );
    }

    next();
  };
}

/**
 * Admin-only access middleware
 */
export const requireAdmin = requireRole(['ADMIN']);

/**
 * Consultant or Admin access middleware
 */
export const requireConsultantOrAdmin = requireRole(['ADMIN', 'CONSULTANT']);

// ─── Tenant Isolation ────────────────────────────────────────────────────────

/**
 * Get tenant filter for database queries
 * This is critical for multi-tenant data isolation
 */
export function getTenantFilter(req: AuthenticatedRequest): { orgId: string } {
  if (!req.user?.orgId) {
    throw new AppError('Organization ID not found in request', 401);
  }
  return { orgId: req.user.orgId };
}

// ─── Validation Middleware ───────────────────────────────────────────────────

/**
 * Validate request body against Zod schema
 */
export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void | Response => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join(', ');
      return errorResponse(res, `Validation failed: ${errors}`, 400);
    }

    req.body = result.data;
    next();
  };
}

/**
 * Validate query parameters against Zod schema
 */
export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void | Response => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      const errors = result.error.errors
        .map((e) => `${e.path.join('.')}: ${e.message}`)
        .join(', ');
      return errorResponse(res, `Invalid query parameters: ${errors}`, 400);
    }

    req.query = result.data as any;
    next();
  };
}

// ─── Error Handling Middleware ───────────────────────────────────────────────

/**
 * Async handler wrapper for catching errors
 */
export function asyncHandler(
  handler: (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => Promise<any>
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/**
 * Global error handler middleware
 */
export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  console.error('Error:', err);

  // Handle known error types
  if (err instanceof AppError) {
    return errorResponse(res, err.message, err.statusCode);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return errorResponse(res, err.message, 400);
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return errorResponse(res, 'Invalid ID format', 400);
  }

  // MongoDB duplicate key error
  if ((err as any).code === 11000) {
    return errorResponse(res, 'Duplicate entry exists', 409);
  }

  // Default to 500 internal server error
  return errorResponse(
    res,
    err.message || 'Internal server error',
    500
  );
}

// ─── Request Method Validation ───────────────────────────────────────────────

/**
 * Restrict endpoint to specific HTTP methods
 */
export function allowMethods(methods: string[]) {
  return (req: Request, res: Response, next: NextFunction): void | Response => {
    if (!methods.includes(req.method)) {
      return errorResponse(
        res,
        `Method ${req.method} not allowed. Allowed: ${methods.join(', ')}`,
        405
      );
    }
    next();
  };
}

// ─── Request Logging ─────────────────────────────────────────────────────────

/**
 * Simple request logging middleware
 */
export function requestLogger(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
}
