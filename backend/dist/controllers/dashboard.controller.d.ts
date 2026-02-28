/**
 * Dashboard Controller
 * Handles dashboard statistics endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/dashboard/stats
 * Get dashboard statistics for charts and overview
 */
export declare function getDashboardStats(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=dashboard.controller.d.ts.map