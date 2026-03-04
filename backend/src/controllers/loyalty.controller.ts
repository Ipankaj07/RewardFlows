/**
 * Loyalty Controller
 * Handles loyalty points balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all customers
 * - ADMIN (with userId): That specific user's data
 * - CONSULTANT/CUSTOMER: Own data only (userId param is ignored)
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
 * Get loyalty points balance (platform-wide for admin, own for others)
 */
export async function getBalance(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId } = req.query as Record<string, string>;
  const userRole = req.user!.role;

  // ── Admin Platform-Wide View ─────────────────────────────────────────────
  if (userRole === 'ADMIN' && !userId) {
    const orgObjectId = new mongoose.Types.ObjectId(tenantFilter.orgId);

    const [earnedResult, redeemedResult] = await Promise.all([
      LoyaltyTransaction.aggregate([
        { $match: { orgId: orgObjectId, type: 'EARNED' } },
        { $group: { _id: null, total: { $sum: '$points' } } },
      ]),
      LoyaltyTransaction.aggregate([
        { $match: { orgId: orgObjectId, type: 'REDEEMED' } },
        { $group: { _id: null, total: { $sum: '$points' } } },
      ]),
    ]);

    const totalEarned = earnedResult[0]?.total || 0;
    const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);
    const currentBalance = totalEarned - totalRedeemed;

    return successResponse(res, {
      platform: true,
      balance: {
        current: currentBalance,
        totalEarned,
        totalRedeemed,
      },
    });
  }

  // ── Single User / Admin Viewing Specific User ────────────────────────────
  // Non-admin users can only view their own data; ignore userId param
  const targetUserId = userRole === 'ADMIN' ? userId : req.user!.userId;

  const user = await User.findOne({
    ...tenantFilter,
    _id: targetUserId,
  })
    .select('firstName lastName email')
    .lean();

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  const targetObjectId = new mongoose.Types.ObjectId(targetUserId);
  const orgObjectId = new mongoose.Types.ObjectId(tenantFilter.orgId);

  const [currentBalance, earnedResult, redeemedResult] = await Promise.all([
    getLoyaltyBalance(tenantFilter.orgId.toString(), targetUserId),
    LoyaltyTransaction.aggregate([
      {
        $match: {
          orgId: orgObjectId,
          customerId: targetObjectId,
          type: 'EARNED',
        },
      },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]),
    LoyaltyTransaction.aggregate([
      {
        $match: {
          orgId: orgObjectId,
          customerId: targetObjectId,
          type: 'REDEEMED',
        },
      },
      { $group: { _id: null, total: { $sum: '$points' } } },
    ]),
  ]);

  const totalEarned = earnedResult[0]?.total || 0;
  const totalRedeemed = Math.abs(redeemedResult[0]?.total || 0);

  return successResponse(res, {
    platform: false,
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
 * Get loyalty transaction history
 *
 * - ADMIN (no userId): All transactions across all users
 * - ADMIN (with userId): That user's transactions
 * - CONSULTANT/CUSTOMER: Own transactions only
 */
export async function getHistory(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId, type, startDate, endDate, page = 1, limit = 50 } = req.query as Record<string, string>;
  const userRole = req.user!.role;

  const query: Record<string, unknown> = {
    orgId: tenantFilter.orgId,
  };

  if (userRole === 'ADMIN') {
    // Admin can optionally filter by a specific user
    if (userId) {
      query.customerId = new mongoose.Types.ObjectId(userId);
    }
    // No userId → admin sees all transactions (no customerId filter)
  } else {
    // Non-admin users see only their own transactions
    query.customerId = new mongoose.Types.ObjectId(req.user!.userId);
  }

  if (type) query.type = type;
  if (startDate || endDate) {
    query.createdAt = {} as Record<string, Date>;
    if (startDate) (query.createdAt as Record<string, Date>).$gte = new Date(startDate);
    if (endDate) (query.createdAt as Record<string, Date>).$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [transactions, total] = await Promise.all([
    LoyaltyTransaction.find(query)
      .populate('purchaseId', 'invoiceNumber totalAmount')
      .populate('customerId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    LoyaltyTransaction.countDocuments(query),
  ]);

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
