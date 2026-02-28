/**
 * Users Controller
 * Handles user management endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * POST /api/users
 * Create new user (Admin only)
 */
export declare function createUser(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/users
 * List users in organization (Admin only)
 */
export declare function listUsers(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/users/:id
 * Get user by ID
 */
export declare function getUserById(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * PUT /api/users/:id
 * Update user
 */
export declare function updateUser(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * DELETE /api/users/:id
 * Deactivate user (soft delete)
 */
export declare function deleteUser(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=users.controller.d.ts.map