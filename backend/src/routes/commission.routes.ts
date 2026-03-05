/**
 * Commission Routes
 * /api/commission/*
 */

import { Router } from 'express';
import { commissionController } from '../controllers';
import { asyncHandler, authenticate } from '../middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/balance', asyncHandler(commissionController.getBalance));
router.get('/history', asyncHandler(commissionController.getHistory));
router.post('/withdraw', asyncHandler(commissionController.withdraw));

export default router;
