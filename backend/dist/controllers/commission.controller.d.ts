/**
 * Commission Controller
 * Handles commission balance and history endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/commission/balance
 * Get commission balance for user
 */
export declare function getBalance(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/commission/history
 * Get commission history for user
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=commission.controller.d.ts.map