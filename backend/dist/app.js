"use strict";
/**
 * Express Application
 * Core app configuration and middleware setup
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const config_1 = require("./config");
const middleware_1 = require("./middleware");
const routes_1 = __importDefault(require("./routes"));
/**
 * Create and configure Express application
 */
function createApp() {
    const app = (0, express_1.default)();
    // ─── CORS Middleware ─────────────────────────────────────────────────────────
    app.use((req, res, next) => {
        const origin = req.headers.origin;
        // Allow configured origins, localhost in development, or any Vercel deployment
        if (origin) {
            const isAllowed = config_1.config.corsOrigins.includes(origin) ||
                (config_1.config.env === 'development' && origin.startsWith('http://localhost:')) ||
                origin.endsWith('.vercel.app');
            if (isAllowed) {
                res.setHeader('Access-Control-Allow-Origin', origin);
            }
        }
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Cookie');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        // Handle preflight
        if (req.method === 'OPTIONS') {
            return res.status(200).end();
        }
        next();
    });
    // ─── Body Parsing ────────────────────────────────────────────────────────────
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    // ─── Request Logging ─────────────────────────────────────────────────────────
    if (config_1.config.env !== 'test') {
        app.use(middleware_1.requestLogger);
    }
    // ─── API Routes ──────────────────────────────────────────────────────────────
    app.use('/api', routes_1.default);
    // ─── 404 Handler ─────────────────────────────────────────────────────────────
    app.use((_req, res) => {
        res.status(404).json({
            success: false,
            error: 'Endpoint not found',
        });
    });
    // ─── Global Error Handler ────────────────────────────────────────────────────
    app.use(middleware_1.errorHandler);
    return app;
}
exports.default = createApp;
//# sourceMappingURL=app.js.map