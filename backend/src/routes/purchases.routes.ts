/**
 * Purchases Routes
 * /api/purchases/*
 */

import { Router } from 'express';
import { purchasesController } from '../controllers';
import {
    asyncHandler,
    authenticate,
    requireConsultantOrAdmin,
    validateBody,
    validateQuery,
} from '../middleware';
import { createPurchaseSchema, listPurchasesQuerySchema } from '../validators';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List purchases (all authenticated users can view their relevant purchases)
router.get('/', validateQuery(listPurchasesQuerySchema), asyncHandler(purchasesController.list));
router.get('/:id', asyncHandler(purchasesController.getById));

// Create purchase (consultant or admin)
router.post('/', requireConsultantOrAdmin, validateBody(createPurchaseSchema), asyncHandler(purchasesController.create));

export default router;
