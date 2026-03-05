"use strict";
/**
 * Routes Index
 * Combine all route modules
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const auth_routes_1 = __importDefault(require("./auth.routes"));
const commission_routes_1 = __importDefault(require("./commission.routes"));
const dashboard_routes_1 = __importDefault(require("./dashboard.routes"));
const loyalty_routes_1 = __importDefault(require("./loyalty.routes"));
const products_routes_1 = __importDefault(require("./products.routes"));
const purchases_routes_1 = __importDefault(require("./purchases.routes"));
const redemption_routes_1 = __importDefault(require("./redemption.routes"));
const settings_routes_1 = __importDefault(require("./settings.routes"));
const users_routes_1 = __importDefault(require("./users.routes"));
const router = (0, express_1.Router)();
// Health check
router.get('/health', (_req, res) => {
    const dbState = mongoose_1.default.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' :
        dbState === 2 ? 'connecting' :
            dbState === 3 ? 'disconnecting' :
                'disconnected';
    res.json({
        success: true,
        data: {
            status: 'ok',
            timestamp: new Date().toISOString(),
            version: process.env.npm_package_version || '1.0.0',
            database: dbStatus,
        },
    });
});
// Mount all routes
router.use('/auth', auth_routes_1.default);
router.use('/users', users_routes_1.default);
router.use('/products', products_routes_1.default);
router.use('/purchases', purchases_routes_1.default);
router.use('/commission', commission_routes_1.default);
router.use('/loyalty', loyalty_routes_1.default);
router.use('/redemption', redemption_routes_1.default);
router.use('/settings', settings_routes_1.default);
router.use('/dashboard', dashboard_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map