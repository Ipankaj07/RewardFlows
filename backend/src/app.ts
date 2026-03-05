/**
 * Express Application
 * Core app configuration and middleware setup
 */

import express, { Express } from 'express';
import { config } from './config';
import { errorHandler, requestLogger } from './middleware';
import routes from './routes';

/**
 * Create and configure Express application
 */
export function createApp(): Express {
  const app = express();

  // ─── CORS Middleware ─────────────────────────────────────────────────────────
  app.use((req, res, next) => {
    const origin = req.headers.origin;

    // Allow configured origins, localhost in development, or any Vercel deployment
    if (origin) {
      const isAllowed =
        config.corsOrigins.includes(origin) ||
        (config.env === 'development' && origin.startsWith('http://localhost:')) ||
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
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ─── Request Logging ─────────────────────────────────────────────────────────
  if (config.env !== 'test') {
    app.use(requestLogger);
  }

  // ─── API Routes ──────────────────────────────────────────────────────────────
  app.use('/api', routes);

  // ─── 404 Handler ─────────────────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: 'Endpoint not found',
    });
  });

  // ─── Global Error Handler ────────────────────────────────────────────────────
  app.use(errorHandler);

  return app;
}

export default createApp;
