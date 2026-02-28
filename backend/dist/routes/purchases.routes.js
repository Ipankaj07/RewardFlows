"use strict";
/**
 * Purchases Routes
 * /api/purchases/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(middleware_1.authenticate);
// List purchases (all authenticated users can view their relevant purchases)
router.get('/', (0, middleware_1.validateQuery)(validators_1.listPurchasesQuerySchema), (0, middleware_1.asyncHandler)(controllers_1.purchasesController.list));
router.get('/:id', (0, middleware_1.asyncHandler)(controllers_1.purchasesController.getById));
// Create purchase (consultant or admin)
router.post('/', middleware_1.requireConsultantOrAdmin, (0, middleware_1.validateBody)(validators_1.createPurchaseSchema), (0, middleware_1.asyncHandler)(controllers_1.purchasesController.create));
exports.default = router;
//# sourceMappingURL=purchases.routes.js.map