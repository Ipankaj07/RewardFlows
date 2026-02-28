/**
 * Auth Controller
 * Handles authentication endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * POST /api/auth/login
 */
export declare function login(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * POST /api/auth/register
 */
export declare function register(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * POST /api/auth/logout
 */
export declare function logout(_req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/auth/me
 */
export declare function getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=auth.controller.d.ts.map