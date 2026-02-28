import mongoose from 'mongoose';
import { ApiError, roundToTwo } from '../lib/helpers';
import LoyaltyTransaction, { LoyaltyTransactionType } from '../models/LoyaltyTransaction';
import RedemptionCatalog from '../models/RedemptionCatalog';
import RedemptionTransaction, {
    IRedemptionTransaction,
    RedemptionStatus,
} from '../models/RedemptionTransaction';
import Settings from '../models/Settings';
import { getLoyaltyBalance } from './purchaseService';

interface RedeemPointsDTO {
  orgId: string;
  customerId: string;
  catalogItemId: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

interface RedeemCashDTO {
  orgId: string;
  customerId: string;
  points: number;
}

/**
 * Redeem points for a catalog item (product, voucher, etc.)
 */
export async function redeemCatalogItem(
  data: RedeemPointsDTO
): Promise<IRedemptionTransaction> {
  // Fetch catalog item
  const catalogItem = await RedemptionCatalog.findOne({
    _id: data.catalogItemId,
    orgId: data.orgId,
    isActive: true,
  });

  if (!catalogItem) {
    throw new ApiError('Redemption item not found or inactive', 404);
  }

  // Check stock availability (if applicable)
  if (
    catalogItem.stock !== undefined &&
    catalogItem.stock !== null &&
    catalogItem.stock < 1
  ) {
    throw new ApiError('Item is out of stock', 400);
  }

  // Get customer's loyalty balance
  const currentBalance = await getLoyaltyBalance(data.orgId, data.customerId);

  // Check if customer has enough points
  if (currentBalance < catalogItem.pointsRequired) {
    throw new ApiError(
      `Insufficient points. Required: ${catalogItem.pointsRequired}, Available: ${currentBalance}`,
      400
    );
  }

  // Start MongoDB session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create redemption transaction
    const redemption = new RedemptionTransaction({
      orgId: data.orgId,
      customerId: data.customerId,
      catalogItemId: catalogItem._id,
      catalogItemName: catalogItem.name,
      pointsDeducted: catalogItem.pointsRequired,
      cashValue: catalogItem.cashValue,
      status: RedemptionStatus.PENDING,
      shippingAddress: data.shippingAddress,
    });

    await redemption.save({ session });

    // Create loyalty transaction (deduct points)
    const loyaltyTransaction = new LoyaltyTransaction({
      orgId: data.orgId,
      customerId: data.customerId,
      redemptionId: redemption._id,
      type: LoyaltyTransactionType.REDEEMED,
      points: -catalogItem.pointsRequired, // Negative for deduction
      description: `Redeemed: ${catalogItem.name}`,
      balanceAfter: currentBalance - catalogItem.pointsRequired,
    });

    await loyaltyTransaction.save({ session });

    // Decrement stock if applicable
    if (catalogItem.stock !== undefined && catalogItem.stock !== null) {
      await RedemptionCatalog.updateOne(
        { _id: catalogItem._id },
        { $inc: { stock: -1 } },
        { session }
      );
    }

    // Commit transaction
    await session.commitTransaction();

    return redemption;
  } catch (error) {
    // Rollback on error
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Redeem points for cash
 */
export async function redeemPointsForCash(
  data: RedeemCashDTO
): Promise<{ cashValue: number; pointsRedeemed: number }> {
  // Load settings to get cash conversion rate
  const settings = await Settings.findOne({ orgId: data.orgId });

  if (!settings) {
    throw new ApiError('Organization settings not found', 404);
  }

  if (!settings.rewardProgramEnabled) {
    throw new ApiError('Reward program is disabled', 400);
  }

  // Get customer's loyalty balance
  const currentBalance = await getLoyaltyBalance(data.orgId, data.customerId);

  // Check if customer has enough points
  if (currentBalance < data.points) {
    throw new ApiError(
      `Insufficient points. Requested: ${data.points}, Available: ${currentBalance}`,
      400
    );
  }

  // Calculate cash value
  const cashValue = roundToTwo(data.points * settings.cashConversionRate);

  // Start MongoDB session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create loyalty transaction (deduct points)
    const loyaltyTransaction = new LoyaltyTransaction({
      orgId: data.orgId,
      customerId: data.customerId,
      type: LoyaltyTransactionType.REDEEMED,
      points: -data.points, // Negative for deduction
      description: `Redeemed ${data.points} points for $${cashValue}`,
      balanceAfter: currentBalance - data.points,
    });

    await loyaltyTransaction.save({ session });

    // Commit transaction
    await session.commitTransaction();

    return {
      cashValue,
      pointsRedeemed: data.points,
    };
  } catch (error) {
    // Rollback on error
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Get redemption catalog for an organization
 */
export async function getRedemptionCatalog(
  orgId: string,
  isActive: boolean = true
) {
  return RedemptionCatalog.find({
    orgId,
    isActive,
  })
    .sort({ pointsRequired: 1 })
    .lean();
}

/**
 * Get redemption history for a customer
 */
export async function getRedemptionHistory(
  orgId: string,
  customerId: string,
  limit: number = 50,
  skip: number = 0
) {
  const redemptions = await RedemptionTransaction.find({
    orgId,
    customerId,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .lean();

  const total = await RedemptionTransaction.countDocuments({
    orgId,
    customerId,
  });

  return {
    redemptions,
    total,
    hasMore: skip + limit < total,
  };
}

/**
 * Update redemption status (admin function)
 */
export async function updateRedemptionStatus(
  orgId: string,
  redemptionId: string,
  status: RedemptionStatus,
  trackingNumber?: string
): Promise<IRedemptionTransaction> {
  const redemption = await RedemptionTransaction.findOneAndUpdate(
    {
      _id: redemptionId,
      orgId,
    },
    {
      status,
      ...(trackingNumber && { trackingNumber }),
    },
    { new: true }
  );

  if (!redemption) {
    throw new ApiError('Redemption not found', 404);
  }

  return redemption;
}
