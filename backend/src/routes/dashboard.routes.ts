/**
 * Dashboard Routes
 * Dashboard statistics API endpoints
 */

import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboard.controller';
import { asyncHandler, authenticate, requireAdmin } from '../middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// GET /api/dashboard/stats - Get dashboard statistics (Admin only)
router.get('/stats', requireAdmin, asyncHandler(getDashboardStats));

export default router;
