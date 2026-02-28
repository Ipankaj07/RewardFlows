"use strict";
/**
 * Application Configuration
 * Centralized configuration management with environment validation
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTest = exports.isProd = exports.isDev = exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
function getEnvVar(key, defaultValue) {
    const value = process.env[key] || defaultValue;
    if (!value) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
exports.config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3001', 10),
    mongoUri: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/rewardflow'),
    jwtSecret: getEnvVar('JWT_SECRET', 'dev-secret-change-in-production'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3002').split(','),
};
exports.isDev = exports.config.env === 'development';
exports.isProd = exports.config.env === 'production';
exports.isTest = exports.config.env === 'test';
exports.default = exports.config;
//# sourceMappingURL=index.js.map