"use strict";
/**
 * Auth Routes
 * /api/auth/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
// Public routes
router.post('/login', (0, middleware_1.validateBody)(validators_1.loginSchema), (0, middleware_1.asyncHandler)(controllers_1.authController.login));
router.post('/register', (0, middleware_1.validateBody)(validators_1.registerSchema), (0, middleware_1.asyncHandler)(controllers_1.authController.register));
router.post('/logout', (0, middleware_1.asyncHandler)(controllers_1.authController.logout));
// Protected routes
router.get('/me', middleware_1.authenticate, (0, middleware_1.asyncHandler)(controllers_1.authController.getCurrentUser));
exports.default = router;
//# sourceMappingURL=auth.routes.js.map