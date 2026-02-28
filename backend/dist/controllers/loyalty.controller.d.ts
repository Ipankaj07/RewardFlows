/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/loyalty/balance
 * Get loyalty points balance for user
 */
export declare function getBalance(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/loyalty/history
 * Get loyalty transaction history for user
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=loyalty.controller.d.ts.map