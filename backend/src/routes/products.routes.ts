/**
 * Products Routes
 * /api/products/*
 */

import { Router } from 'express';
import multer from 'multer';
import { productsController } from '../controllers';
import {
    asyncHandler,
    authenticate,
    requireAdmin,
    requireConsultantOrAdmin,
    validateBody,
    validateQuery,
} from '../middleware';
import { createProductSchema, listProductsQuerySchema } from '../validators';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes require authentication
router.use(authenticate);

// List products (all authenticated users)
router.get('/', validateQuery(listProductsQuerySchema), asyncHandler(productsController.listProducts));
router.get('/:id', asyncHandler(productsController.getProductById));

// Create/Update/Delete (consultant or admin)
router.post('/', requireConsultantOrAdmin, validateBody(createProductSchema), asyncHandler(productsController.createProduct));
router.put('/:id', requireAdmin, asyncHandler(productsController.updateProduct));
router.delete('/:id', requireAdmin, asyncHandler(productsController.deleteProduct));

// Import products (admin only)
router.post('/import', requireAdmin, upload.single('file'), asyncHandler(productsController.importProducts));

export default router;
