/**
 * Express Middleware
 * Authentication, authorization, error handling, and request validation
 */
import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AuthenticatedRequest } from '../types';
import { AppError } from '../utils';
/**
 * Verify JWT token and attach user info to request
 */
export declare function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void | Response;
/**
 * Role-based access control middleware factory
 */
export declare function requireRole(allowedRoles: string[]): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void | Response;
/**
 * Admin-only access middleware
 */
export declare const requireAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void | Response;
/**
 * Consultant or Admin access middleware
 */
export declare const requireConsultantOrAdmin: (req: AuthenticatedRequest, res: Response, next: NextFunction) => void | Response;
/**
 * Get tenant filter for database queries
 * This is critical for multi-tenant data isolation
 */
export declare function getTenantFilter(req: AuthenticatedRequest): {
    orgId: string;
};
/**
 * Validate request body against Zod schema
 */
export declare function validateBody(schema: ZodType): (req: Request, res: Response, next: NextFunction) => void | Response;
/**
 * Validate query parameters against Zod schema
 */
export declare function validateQuery(schema: ZodType): (req: Request, res: Response, next: NextFunction) => void | Response;
/**
 * Async handler wrapper for catching errors
 */
export declare function asyncHandler(handler: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<any>): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void;
/**
 * Global error handler middleware
 */
export declare function errorHandler(err: Error | AppError, _req: Request, res: Response, _next: NextFunction): Response;
/**
 * Restrict endpoint to specific HTTP methods
 */
export declare function allowMethods(methods: string[]): (req: Request, res: Response, next: NextFunction) => void | Response;
/**
 * Simple request logging middleware
 */
export declare function requestLogger(req: Request, _res: Response, next: NextFunction): void;
//# sourceMappingURL=index.d.ts.map