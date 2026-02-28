"use strict";
/**
 * Dashboard Routes
 * Dashboard statistics API endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(middleware_1.authenticate);
// GET /api/dashboard/stats - Get dashboard statistics (Admin only)
router.get('/stats', middleware_1.requireAdmin, (0, middleware_1.asyncHandler)(dashboard_controller_1.getDashboardStats));
exports.default = router;
//# sourceMappingURL=dashboard.routes.js.map