/**
 * Users Routes
 * /api/users/*
 */

import { Router } from 'express';
import { usersController } from '../controllers';
import {
    asyncHandler,
    authenticate,
    requireAdmin,
    validateBody,
    validateQuery,
} from '../middleware';
import { createUserSchema, listUsersQuerySchema } from '../validators';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate, requireAdmin);

router.post('/', validateBody(createUserSchema), asyncHandler(usersController.createUser));
router.get('/', validateQuery(listUsersQuerySchema), asyncHandler(usersController.listUsers));
router.get('/:id', asyncHandler(usersController.getUserById));
router.put('/:id', asyncHandler(usersController.updateUser));
router.delete('/:id', asyncHandler(usersController.deleteUser));

export default router;
