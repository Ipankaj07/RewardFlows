/**
 * Routes Index
 * Combine all route modules
 */

import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes';
import commissionRoutes from './commission.routes';
import dashboardRoutes from './dashboard.routes';
import loyaltyRoutes from './loyalty.routes';
import productsRoutes from './products.routes';
import purchasesRoutes from './purchases.routes';
import redemptionRoutes from './redemption.routes';
import settingsRoutes from './settings.routes';
import usersRoutes from './users.routes';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus =
    dbState === 1 ? 'connected' :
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
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/products', productsRoutes);
router.use('/purchases', purchasesRoutes);
router.use('/commission', commissionRoutes);
router.use('/loyalty', loyaltyRoutes);
router.use('/redemption', redemptionRoutes);
router.use('/settings', settingsRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
