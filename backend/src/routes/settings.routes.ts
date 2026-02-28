/**
 * Settings Routes
 * /api/settings/*
 */

import { Router } from 'express';
import { settingsController } from '../controllers';
import { asyncHandler, authenticate, requireAdmin, validateBody } from '../middleware';
import { updateSettingsSchema } from '../validators';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate, requireAdmin);

router.get('/', asyncHandler(settingsController.getSettings));
router.put('/', validateBody(updateSettingsSchema), asyncHandler(settingsController.updateSettings));

export default router;
