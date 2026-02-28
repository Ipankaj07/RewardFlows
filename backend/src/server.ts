/**
 * Server Entry Point
 * Application bootstrap and startup
 */

import { createApp } from './app';
import { config } from './config';
import { connectDB } from './config/database';

async function main() {
  try {
    // Connect to database
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start server
    app.listen(config.port, () => {
      console.log(`
┌──────────────────────────────────────────────────────────┐
│                                                          │
│   🚀 RewardFlow API Server                               │
│                                                          │
│   Environment: ${config.env.padEnd(40)}│
│   Port:        ${String(config.port).padEnd(40)}│
│   Health:      http://localhost:${config.port}/api/health${' '.repeat(Math.max(0, 17 - String(config.port).length))}│
│                                                          │
└──────────────────────────────────────────────────────────┘
      `);
    });
  } catch (error) {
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
