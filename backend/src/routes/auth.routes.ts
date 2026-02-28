/**
 * Auth Routes
 * /api/auth/*
 */

import { Router } from 'express';
import { authController } from '../controllers';
import { asyncHandler, authenticate, validateBody } from '../middleware';
import { loginSchema, registerSchema } from '../validators';

const router = Router();

// Public routes
router.post('/login', validateBody(loginSchema), asyncHandler(authController.login));
router.post('/register', validateBody(registerSchema), asyncHandler(authController.register));
router.post('/logout', asyncHandler(authController.logout));

// Protected routes
router.get('/me', authenticate, asyncHandler(authController.getCurrentUser));

export default router;
