/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
 */

import { Response } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import LoyaltyTransaction from '../models/LoyaltyTransaction';
import User from '../models/User';
import { getLoyaltyBalance } from '../services/redemption.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, successResponse } from '../utils';

/**
 * GET /api/loyalty/balance
 * Get loyalty points balance for user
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

  // Calculate current balance from transactions
  const currentBalance = await getLoyaltyBalance(
    tenantFilter.orgId.toString(),
    targetUserId
  );

  // Get points statistics
  const targetUserObjectId = new mongoose.Types.ObjectId(targetUserId);
  const [earnedResult, redeemedResult] = await Promise.all([
    LoyaltyTransaction.aggregate([
      {
        $match: {
          orgId: tenantFilter.orgId,
          customerId: targetUserObjectId,
          type: 'EARNED',
        },
      },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]),
    LoyaltyTransaction.aggregate([
      {
        $match: {
          orgId: tenantFilter.orgId,
          customerId: targetUserObjectId,
          type: 'REDEEMED',
        },
      },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]),
  ]);

  const totalEarned = earnedResult[0]?.total || 0;
  const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);

  return successResponse(res, {
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    balance: {
      current: currentBalance,
      totalEarned,
      totalRedeemed,
    },
  });
}

/**
 * GET /api/loyalty/history
 * Get loyalty transaction history for user
 */
export async function getHistory(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query as Record<string, string>;

  const targetUserId = userId || req.user!.userId;
  const targetUserObjectId = new mongoose.Types.ObjectId(targetUserId);

  const query: Record<string, unknown> = {
    orgId: tenantFilter.orgId,
    customerId: targetUserObjectId,
  };

  if (type) query.type = type;
  if (startDate || endDate) {
    query.createdAt = {} as Record<string, Date>;
    if (startDate) (query.createdAt as Record<string, Date>).$gte = new Date(startDate);
    if (endDate) (query.createdAt as Record<string, Date>).$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const transactions = await LoyaltyTransaction.find(query)
    .populate('purchaseId', 'invoiceNumber totalAmount')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit))
    .lean();

  const total = await LoyaltyTransaction.countDocuments(query);

  return successResponse(res, {
    transactions,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
}
