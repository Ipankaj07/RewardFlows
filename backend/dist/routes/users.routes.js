"use strict";
/**
 * Users Routes
 * /api/users/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
// All routes require authentication and admin role
router.use(middleware_1.authenticate, middleware_1.requireAdmin);
router.post('/', (0, middleware_1.validateBody)(validators_1.createUserSchema), (0, middleware_1.asyncHandler)(controllers_1.usersController.createUser));
router.get('/', (0, middleware_1.validateQuery)(validators_1.listUsersQuerySchema), (0, middleware_1.asyncHandler)(controllers_1.usersController.listUsers));
router.get('/:id', (0, middleware_1.asyncHandler)(controllers_1.usersController.getUserById));
router.put('/:id', (0, middleware_1.asyncHandler)(controllers_1.usersController.updateUser));
router.delete('/:id', (0, middleware_1.asyncHandler)(controllers_1.usersController.deleteUser));
exports.default = router;
//# sourceMappingURL=users.routes.js.map