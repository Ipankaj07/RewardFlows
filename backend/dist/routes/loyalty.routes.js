"use strict";
/**
 * Loyalty Routes
 * /api/loyalty/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(middleware_1.authenticate);
router.get('/balance', (0, middleware_1.asyncHandler)(controllers_1.loyaltyController.getBalance));
router.get('/history', (0, middleware_1.asyncHandler)(controllers_1.loyaltyController.getHistory));
exports.default = router;
//# sourceMappingURL=loyalty.routes.js.map