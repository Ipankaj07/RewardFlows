/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/redemption/catalog
 * Get redemption catalog
 */
export declare function getCatalog(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * POST /api/redemption/redeem
 * Redeem loyalty points
 */
export declare function redeem(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/redemption/history
 * Get redemption history
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=redemption.controller.d.ts.map