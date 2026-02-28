"use strict";
/**
 * Server Entry Point
 * Application bootstrap and startup
 */
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const config_1 = require("./config");
const database_1 = require("./config/database");
async function main() {
    try {
        // Connect to database
        await (0, database_1.connectDB)();
        // Create Express app
        const app = (0, app_1.createApp)();
        // Start server
        app.listen(config_1.config.port, () => {
            console.log(`
┌──────────────────────────────────────────────────────────┐
│                                                          │
│   🚀 RewardFlow API Server                               │
│                                                          │
│   Environment: ${config_1.config.env.padEnd(40)}│
│   Port:        ${String(config_1.config.port).padEnd(40)}│
│   Health:      http://localhost:${config_1.config.port}/api/health${' '.repeat(Math.max(0, 17 - String(config_1.config.port).length))}│
│                                                          │
└──────────────────────────────────────────────────────────┘
      `);
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
});
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
// Start server
main();
//# sourceMappingURL=server.js.map