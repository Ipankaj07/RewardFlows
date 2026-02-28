/**
 * Redemption Controller
 * Handles redemption catalog and redemption endpoints
 */

import { Response } from 'express';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import RedemptionCatalog from '../models/RedemptionCatalog';
import {
    redeemCatalogItem,
    redeemPointsForCash,
} from '../services/redemption.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';

/**
 * GET /api/redemption/catalog
 * Get redemption catalog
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
 */
export async function redeem(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const userId = req.user!.userId;
  const { type, catalogItemId, shippingAddress, points } = req.body;

  try {
    if (type === 'catalog') {
      if (!catalogItemId) {
        return errorResponse(res, 'Catalog item ID is required', 400);
      }

      const redemption = await redeemCatalogItem(
        tenantFilter.orgId,
        userId,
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
        userId,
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
 */
export async function getHistory(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId, status, page = 1, limit = 50 } = req.query as any;

  const targetUserId = userId || req.user!.userId;

  const query: any = {
    orgId: tenantFilter.orgId,
    customerId: targetUserId,
  };

  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  
  // Import model here to avoid circular dependency
  const RedemptionTransaction = (await import('../models/RedemptionTransaction')).default;
  
  const redemptions = await RedemptionTransaction.find(query)
    .populate('catalogItemId', 'name description pointsRequired')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await RedemptionTransaction.countDocuments(query);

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
