/**
 * Settings Controller
 * Handles organization settings endpoints
 */
import { Response } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * GET /api/settings
 * Get organization settings
 */
export declare function getSettings(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
/**
 * PUT /api/settings
 * Update organization settings
 */
export declare function updateSettings(req: AuthenticatedRequest, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=settings.controller.d.ts.map