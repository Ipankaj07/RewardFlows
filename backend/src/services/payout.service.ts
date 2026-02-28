/**
 * Payout Service
 * Business logic for consultant commission payouts
 */

import mongoose from 'mongoose';
import CommissionTransaction, {
    CommissionTransactionType,
} from '../models/CommissionTransaction';
import PayoutRequest, {
    IPayoutRequest,
    PayoutMethod,
    PayoutStatus,
} from '../models/PayoutRequest';
import Settings from '../models/Settings';
import { AppError, roundToTwo } from '../utils';
import { getCommissionBalance } from './purchase.service';

interface CreatePayoutRequestDTO {
  orgId: string;
  consultantId: string;
  amount: number;
  method: PayoutMethod;
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    routingNumber: string;
    bankName: string;
  };
  paypalEmail?: string;
  checkAddress?: string;
  notes?: string;
}

interface ProcessPayoutDTO {
  orgId: string;
  payoutRequestId: string;
  status: PayoutStatus;
  adminNotes?: string;
}

/**
 * Create a payout request from a consultant
 */
export async function createPayoutRequest(
  data: CreatePayoutRequestDTO
): Promise<IPayoutRequest> {
  // Load settings to get minimum payout amount
  const settings = await Settings.findOne({ orgId: data.orgId });

  if (!settings) {
    throw new AppError('Organization settings not found', 404);
  }

  // Check if amount meets minimum requirement
  if (data.amount < settings.minimumPayoutAmount) {
    throw new AppError(
      `Minimum payout amount is $${settings.minimumPayoutAmount}`,
      400
    );
  }

  // Get consultant's commission balance
  const currentBalance = await getCommissionBalance(
    data.orgId,
    data.consultantId
  );

  // Check if consultant has sufficient balance
  if (currentBalance < data.amount) {
    throw new AppError(
      `Insufficient balance. Requested: $${data.amount}, Available: $${currentBalance}`,
      400
    );
  }

  // Validate payment method details
  if (data.method === PayoutMethod.BANK_TRANSFER && !data.bankDetails) {
    throw new AppError('Bank details required for bank transfer', 400);
  }

  if (data.method === PayoutMethod.PAYPAL && !data.paypalEmail) {
    throw new AppError('PayPal email required for PayPal payout', 400);
  }

  if (data.method === PayoutMethod.CHECK && !data.checkAddress) {
    throw new AppError('Check address required for check payout', 400);
  }

  // Create payout request
  const payoutRequest = new PayoutRequest({
    orgId: data.orgId,
    consultantId: data.consultantId,
    amount: data.amount,
    method: data.method,
    status: PayoutStatus.PENDING,
    bankDetails: data.bankDetails,
    paypalEmail: data.paypalEmail,
    checkAddress: data.checkAddress,
    requestedDate: new Date(),
    notes: data.notes,
  });

  await payoutRequest.save();

  return payoutRequest;
}

/**
 * Process payout request (approve/reject) - Admin function
 */
export async function processPayoutRequest(
  data: ProcessPayoutDTO
): Promise<IPayoutRequest> {
  const payoutRequest = await PayoutRequest.findOne({
    _id: data.payoutRequestId,
    orgId: data.orgId,
  });

  if (!payoutRequest) {
    throw new AppError('Payout request not found', 404);
  }

  if (payoutRequest.status !== PayoutStatus.PENDING) {
    throw new AppError(
      `Cannot process payout with status: ${payoutRequest.status}`,
      400
    );
  }

  // Start MongoDB session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Update payout request status
    payoutRequest.status = data.status;
    payoutRequest.adminNotes = data.adminNotes;

    if (data.status === PayoutStatus.APPROVED) {
      payoutRequest.processedDate = new Date();
      payoutRequest.status = PayoutStatus.PROCESSING;
    } else if (data.status === PayoutStatus.REJECTED) {
      payoutRequest.processedDate = new Date();
    }

    await payoutRequest.save({ session });

    // If approved, create commission transaction (deduct balance)
    if (data.status === PayoutStatus.APPROVED || data.status === PayoutStatus.PROCESSING) {
      const currentBalance = await getCommissionBalance(
        data.orgId,
        payoutRequest.consultantId.toString()
      );

      const commissionTransaction = new CommissionTransaction({
        orgId: data.orgId,
        consultantId: payoutRequest.consultantId,
        payoutRequestId: payoutRequest._id,
        type: CommissionTransactionType.PAID_OUT,
        amount: -payoutRequest.amount, // Negative for deduction
        description: `Payout via ${payoutRequest.method}`,
        balanceAfter: roundToTwo(currentBalance - payoutRequest.amount),
      });

      await commissionTransaction.save({ session });
    }

    // Commit transaction
    await session.commitTransaction();

    return payoutRequest;
  } catch (error) {
    // Rollback on error
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Complete payout (mark as completed after funds transferred) - Admin function
 */
export async function completePayoutRequest(
  orgId: string,
  payoutRequestId: string
): Promise<IPayoutRequest> {
  const payoutRequest = await PayoutRequest.findOneAndUpdate(
    {
      _id: payoutRequestId,
      orgId,
      status: PayoutStatus.PROCESSING,
    },
    {
      status: PayoutStatus.COMPLETED,
      completedDate: new Date(),
    },
    { new: true }
  );

  if (!payoutRequest) {
    throw new AppError(
      'Payout request not found or not in processing status',
      404
    );
  }

  return payoutRequest;
}

/**
 * Get payout requests for a consultant
 */
export async function getConsultantPayoutRequests(
  orgId: string,
  consultantId: string,
  limit: number = 50,
  skip: number = 0
) {
  const requests = await PayoutRequest.find({
    orgId,
    consultantId,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .lean();

  const total = await PayoutRequest.countDocuments({
    orgId,
    consultantId,
  });

  return {
    requests,
    total,
    hasMore: skip + limit < total,
  };
}

/**
 * Get all payout requests for an organization (Admin)
 */
export async function getAllPayoutRequests(
  orgId: string,
  status?: PayoutStatus,
  limit: number = 50,
  skip: number = 0
) {
  const filter: Record<string, unknown> = { orgId };
  if (status) {
    filter.status = status;
  }

  const requests = await PayoutRequest.find(filter)
    .populate('consultantId', 'firstName lastName mobile email')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .lean();

  const total = await PayoutRequest.countDocuments(filter);

  return {
    requests,
    total,
    hasMore: skip + limit < total,
  };
}
