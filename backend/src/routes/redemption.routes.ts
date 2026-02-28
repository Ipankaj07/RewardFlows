/**
 * Redemption Routes
 * /api/redemption/*
 */

import { Router } from 'express';
import { redemptionController } from '../controllers';
import { asyncHandler, authenticate } from '../middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/catalog', asyncHandler(redemptionController.getCatalog));
router.get('/history', asyncHandler(redemptionController.getHistory));
router.post('/redeem', asyncHandler(redemptionController.redeem));

export default router;
