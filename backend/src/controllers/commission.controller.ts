/**
 * Commission Controller
 * Handles commission balance and history endpoints
 *
 * Role-based logic:
 * - ADMIN (no userId): Platform-wide aggregated totals across all consultants
 * - ADMIN (with userId): That specific consultant's data
 * - CONSULTANT: Own data only (userId param is ignored)
 */

import { Response } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import CommissionTransaction from '../models/CommissionTransaction';
import PayoutRequest from '../models/PayoutRequest';
import User from '../models/User';
import { getCommissionBalance } from '../services/purchase.service';
import { AuthenticatedRequest } from '../types';
import { errorResponse, roundToTwo, successResponse } from '../utils';

/**
 * GET /api/commission/balance
 * Get commission balance (platform-wide for admin, own for consultant)
 */
export async function getBalance(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const { userId } = req.query as Record<string, string>;
  const userRole = req.user!.role;

  // ── Admin Platform-Wide View ─────────────────────────────────────────────
  if (userRole === 'ADMIN' && !userId) {
    const orgObjectId = new mongoose.Types.ObjectId(tenantFilter.orgId);

    const [earnedResult, paidOutResult] = await Promise.all([
      CommissionTransaction.aggregate([
        { $match: { orgId: orgObjectId, type: 'EARNED' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      CommissionTransaction.aggregate([
        { $match: { orgId: orgObjectId, type: 'PAID_OUT' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    const totalEarned = earnedResult[0]?.total || 0;
    const totalPaidOut = Math.abs(paidOutResult[0]?.total || 0);
    const availableBalance = totalEarned - totalPaidOut;

    return successResponse(res, {
      platform: true,
      balance: {
        available: availableBalance,
        pending: 0,
        total: totalEarned,
      },
      totalPaidOut,
    });
  }

  // ── Single Consultant / Admin Viewing Specific User ──────────────────────
  // Consultants can only view their own data; ignore userId param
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

  const [availableBalance, earnedResult, paidOutResult] = await Promise.all([
    getCommissionBalance(tenantFilter.orgId.toString(), targetUserId),
    CommissionTransaction.aggregate([
      {
        $match: {
          orgId: orgObjectId,
          consultantId: targetObjectId,
          type: 'EARNED',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    CommissionTransaction.aggregate([
      {
        $match: {
          orgId: orgObjectId,
          consultantId: targetObjectId,
          type: 'PAID_OUT',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  const totalEarned = earnedResult[0]?.total || 0;
  const totalPaidOut = Math.abs(paidOutResult[0]?.total || 0);

  return successResponse(res, {
    platform: false,
    user: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    balance: {
      available: availableBalance,
      pending: 0,
      total: totalEarned,
    },
    totalPaidOut,
  });
}

/**
 * GET /api/commission/history
 * Get commission transaction history
 *
 * - ADMIN (no userId): All transactions across all consultants
 * - ADMIN (with userId): That consultant's transactions
 * - CONSULTANT: Own transactions only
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
    // Admin can optionally filter by a specific consultant
    if (userId) {
      query.consultantId = new mongoose.Types.ObjectId(userId);
    }
    // No userId → admin sees all transactions (no consultantId filter)
  } else {
    // Consultants see only their own transactions
    query.consultantId = new mongoose.Types.ObjectId(req.user!.userId);
  }

  if (type) query.type = type;
  if (startDate || endDate) {
    query.createdAt = {} as Record<string, Date>;
    if (startDate) (query.createdAt as Record<string, Date>).$gte = new Date(startDate);
    if (endDate) (query.createdAt as Record<string, Date>).$lte = new Date(endDate);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [commissions, total] = await Promise.all([
    CommissionTransaction.find(query)
      .populate('purchaseId', 'invoiceNumber totalAmount')
      .populate('consultantId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    CommissionTransaction.countDocuments(query),
  ]);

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

/**
 * POST /api/commission/withdraw
 * Create a payout / withdraw request
 *
 * - CONSULTANT: Withdraw from own balance
 * - ADMIN: Withdraw on behalf of a specific consultant (consultantId required)
 */
export async function withdraw(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const userRole = req.user!.role;
  const { amount, method, notes, consultantId: bodyConsultantId } = req.body as {
    amount: number;
    method: string;
    notes?: string;
    consultantId?: string;
  };

  // Determine which consultant's balance to deduct
  let targetConsultantId: string;
  if (userRole === 'ADMIN') {
    if (!bodyConsultantId) {
      return errorResponse(res, 'consultantId is required for admin withdrawals', 400);
    }
    targetConsultantId = bodyConsultantId;
  } else {
    targetConsultantId = req.user!.userId;
  }

  // Validate amount
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    return errorResponse(res, 'Amount must be a positive number', 400);
  }

  const withdrawAmount = roundToTwo(Number(amount));

  // Validate method
  const validMethods = ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'];
  if (!method || !validMethods.includes(method)) {
    return errorResponse(res, `Method must be one of: ${validMethods.join(', ')}`, 400);
  }

  // Verify consultant exists in org
  const consultant = await User.findOne({
    _id: targetConsultantId,
    ...tenantFilter,
    role: 'CONSULTANT',
  }).lean();

  if (!consultant) {
    return errorResponse(res, 'Consultant not found', 404);
  }

  // Check available balance
  const availableBalance = await getCommissionBalance(
    tenantFilter.orgId.toString(),
    targetConsultantId
  );

  if (withdrawAmount > availableBalance) {
    return errorResponse(
      res,
      `Insufficient balance. Available: ₹${availableBalance.toFixed(2)}`,
      400
    );
  }

  const orgId = tenantFilter.orgId.toString();
  const balanceAfter = roundToTwo(availableBalance - withdrawAmount);

  // Create payout request + commission transaction atomically
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Record payout request
    const [payoutRequest] = await PayoutRequest.create(
      [
        {
          orgId,
          consultantId: targetConsultantId,
          amount: withdrawAmount,
          method,
          status: 'COMPLETED',
          requestedDate: new Date(),
          notes: notes || `Withdrawal via ${method}`,
        },
      ],
      { session }
    );

    // Record commission transaction (negative amount = deduction)
    await CommissionTransaction.create(
      [
        {
          orgId,
          consultantId: targetConsultantId,
          type: 'PAID_OUT',
          amount: -withdrawAmount,
          description: notes || `Withdrawal via ${method}`,
          balanceAfter,
        },
      ],
      { session }
    );

    // Update consultant's commission balance
    await User.updateOne(
      { _id: targetConsultantId },
      { $inc: { commissionBalance: -withdrawAmount } },
      { session }
    );

    await session.commitTransaction();

    return successResponse(res, {
      payoutRequest: {
        _id: payoutRequest._id,
        amount: withdrawAmount,
        method,
        status: 'COMPLETED',
        balanceAfter,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
