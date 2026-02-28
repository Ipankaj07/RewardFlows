"use strict";
/**
 * Settings Routes
 * /api/settings/*
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controllers_1 = require("../controllers");
const middleware_1 = require("../middleware");
const validators_1 = require("../validators");
const router = (0, express_1.Router)();
// All routes require authentication and admin role
router.use(middleware_1.authenticate, middleware_1.requireAdmin);
router.get('/', (0, middleware_1.asyncHandler)(controllers_1.settingsController.getSettings));
router.put('/', (0, middleware_1.validateBody)(validators_1.updateSettingsSchema), (0, middleware_1.asyncHandler)(controllers_1.settingsController.updateSettings));
exports.default = router;
//# sourceMappingURL=settings.routes.js.map