/**
 * Commission Controller
 * Handles commission balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all consultants
 * - ADMIN (with userId): That specific consultant's data
 * - CONSULTANT: Own data only (userId param is ignored)
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/commission/balance
 * Get commission balance (platform-wide for admin, own for consultant)
 */
export declare function getBalance(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/commission/history
 * Get commission transaction history
 *
 * - ADMIN (no userId): All transactions across all consultants
 * - ADMIN (with userId): That consultant's transactions
 * - CONSULTANT: Own transactions only
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=commission.controller.d.ts.map