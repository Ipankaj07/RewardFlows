/**
 * Purchases Controller
 * Handles purchase transaction endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * POST /api/purchases
 * Create new purchase
 */
export declare function create(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/purchases
 * List purchases
 */
export declare function list(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/purchases/:id
 * Get purchase by ID
 */
export declare function getById(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=purchases.controller.d.ts.map