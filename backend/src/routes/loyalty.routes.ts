/**
 * Loyalty Routes
 * /api/loyalty/*
 */

import { Router } from 'express';
import { loyaltyController } from '../controllers';
import { asyncHandler, authenticate } from '../middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/balance', asyncHandler(loyaltyController.getBalance));
router.get('/history', asyncHandler(loyaltyController.getHistory));

export default router;
