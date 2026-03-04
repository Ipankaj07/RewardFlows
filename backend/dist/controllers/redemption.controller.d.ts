/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 *
 * Role-based logic:
 * - ADMIN: Can redeem on behalf of any user (via targetUserId in body)
 * - ADMIN (no userId in history): See all platform redemptions
 * - ADMIN (with userId in history): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only; can redeem for themselves
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/redemption/catalog
 * Get redemption catalog (all active items)
 */
export declare function getCatalog(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * POST /api/redemption/redeem
 * Redeem loyalty points
 *
 * Body:
 * - type: 'catalog' | 'cash'
 * - catalogItemId: string (for catalog redemption)
 * - shippingAddress: object (optional, for catalog)
 * - points: number (for cash redemption)
 * - targetUserId: string (ADMIN only — redeem on behalf of this user)
 */
export declare function redeem(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * GET /api/redemption/history
 * Get redemption history
 *
 * - ADMIN (no userId): All platform redemptions with user info populated
 * - ADMIN (with userId): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only
 */
export declare function getHistory(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=redemption.controller.d.ts.map