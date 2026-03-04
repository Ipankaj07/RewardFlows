/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 *
 * Role-based logic:
 * - ADMIN: Can redeem on behalf of any user (via targetUserId in body)
 * - ADMIN (no userId in history): See all platform redemptions
 * - ADMIN (with userId in history): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only; can redeem for themselves
 */

import { Response } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import RedemptionCatalog from '../models/RedemptionCatalog';
import RedemptionTransaction from '../models/RedemptionTransaction';
import {
    redeemCatalogItem,
    redeemPointsForCash,
} from '../services/redemption.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';

/**
 * GET /api/redemption/catalog
 * Get redemption catalog (all active items)
 */
export async function getCatalog(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);

  const items = await RedemptionCatalog.find({
    ...tenantFilter,
    isActive: true,
  })
    .sort({ pointsRequired: 1 })
    .lean();

  return successResponse(res, { items });
}

/**
 * POST /api/redemption/redeem
 * Redeem loyalty points
 *
 * Body:
 * - type: 'catalog' | 'cash'
 * - catalogItemId: string (for catalog redemption)
 * - shippingAddress: object (optional, for catalog)
 * - points: number (for cash redemption)
 * - targetUserId: string (ADMIN only — redeem on behalf of this user)
 */
export async function redeem(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const userRole = req.user!.role;
  const { type, catalogItemId, shippingAddress, points, targetUserId } = req.body;

  // Determine who the redemption is for
  let redeemForUserId = req.user!.userId;
  if (userRole === 'ADMIN' && targetUserId) {
    redeemForUserId = targetUserId;
  }

  try {
    if (type === 'catalog') {
      if (!catalogItemId) {
        return errorResponse(res, 'Catalog item ID is required', 400);
      }

      const redemption = await redeemCatalogItem(
        tenantFilter.orgId,
        redeemForUserId,
        catalogItemId,
        shippingAddress
      );

      return successResponse(
        res,
        { redemption },
        'Points redeemed successfully',
        201
      );
    } else if (type === 'cash') {
      if (!points || points <= 0) {
        return errorResponse(res, 'Valid points amount is required', 400);
      }

      const redemption = await redeemPointsForCash(
        tenantFilter.orgId,
        redeemForUserId,
        points
      );

      return successResponse(
        res,
        { redemption },
        'Points redeemed for cash successfully',
        201
      );
    } else {
      return errorResponse(res, 'Invalid redemption type', 400);
    }
  } catch (error: any) {
    return errorResponse(res, error.message, 400);
  }
}

/**
 * GET /api/redemption/history
 * Get redemption history
 *
 * - ADMIN (no userId): All platform redemptions with user info populated
 * - ADMIN (with userId): That user's redemptions
 * - CONSULTANT/CUSTOMER: Own redemptions only
 */
export async function getHistory(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId, status, page = 1, limit = 50 } = req.query as any;
  const userRole = req.user!.role;

  const query: any = {
    orgId: tenantFilter.orgId,
  };

  if (userRole === 'ADMIN') {
    // Admin can optionally filter by a specific user
    if (userId) {
      query.customerId = new mongoose.Types.ObjectId(userId);
    }
    // No userId → admin sees all redemptions (no customerId filter)
  } else {
    // Non-admin users see only their own redemptions
    query.customerId = new mongoose.Types.ObjectId(req.user!.userId);
  }

  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);

  const [redemptions, total] = await Promise.all([
    RedemptionTransaction.find(query)
      .populate('catalogItemId', 'name description pointsRequired')
      .populate('customerId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    RedemptionTransaction.countDocuments(query),
  ]);

  return successResponse(res, {
    redemptions,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}
