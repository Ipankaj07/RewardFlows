"use strict";
/**
 * Redemption Routes
 * /api/redemption/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(middleware_1.authenticate);
router.get('/catalog', (0, middleware_1.asyncHandler)(controllers_1.redemptionController.getCatalog));
router.get('/history', (0, middleware_1.asyncHandler)(controllers_1.redemptionController.getHistory));
router.post('/redeem', (0, middleware_1.asyncHandler)(controllers_1.redemptionController.redeem));
exports.default = router;
//# sourceMappingURL=redemption.routes.js.map