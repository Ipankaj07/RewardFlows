/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all customers
 * - ADMIN (with userId): That specific user's data
 * - CONSULTANT/CUSTOMER: Own data only (userId param is ignored)
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/loyalty/balance
 * Get loyalty points balance (platform-wide for admin, own for others)
 */
export declare function getBalance(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/loyalty/history
 * Get loyalty transaction history
 *
 * - ADMIN (no userId): All transactions across all users
 * - ADMIN (with userId): That user's transactions
 * - CONSULTANT/CUSTOMER: Own transactions only
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=loyalty.controller.d.ts.map