/**
 * Commission Controller
 * Handles commission balance and history endpoints
 */

import { Response } from 'express';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import CommissionTransaction from '../models/CommissionTransaction';
import User from '../models/User';
import { getCommissionBalance } from '../services/purchase.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';

/**
 * GET /api/commission/balance
 * Get commission balance for user
 */
export async function getBalance(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId } = req.query as Record<string, string>;

  // Use query userId or authenticated user's id
  const targetUserId = userId || req.user!.userId;

  // Get user info
  const user = await User.findOne({
    ...tenantFilter,
    _id: targetUserId,
  })
    .select('firstName lastName email')
    .lean();

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  // Get commission balance using service
  const availableBalance = await getCommissionBalance(
    tenantFilter.orgId.toString(),
    targetUserId
  );

  // Get pending commission total
  const pendingResult = await CommissionTransaction.aggregate([
    {
      $match: {
        orgId: tenantFilter.orgId,
        consultantId: targetUserId,
        type: 'PENDING',
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
      },
    },
  ]);

  const pendingTotal = pendingResult[0]?.total || 0;

  return successResponse(res, {
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    balance: {
      available: availableBalance,
      pending: pendingTotal,
      total: availableBalance + pendingTotal,
    },
  });
}

/**
 * GET /api/commission/history
 * Get commission history for user
 */
export async function getHistory(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query as Record<string, string>;

  const targetUserId = userId || req.user!.userId;

  const query: Record<string, unknown> = {
    orgId: tenantFilter.orgId,
    consultantId: targetUserId,
  };

  if (type) query.type = type;
  if (startDate || endDate) {
    query.createdAt = {} as Record<string, Date>;
    if (startDate) (query.createdAt as Record<string, Date>).$gte = new Date(startDate);
    if (endDate) (query.createdAt as Record<string, Date>).$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const commissions = await CommissionTransaction.find(query)
    .populate('purchaseId', 'invoiceNumber totalAmount')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await CommissionTransaction.countDocuments(query);

  return successResponse(res, {
    commissions,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}
