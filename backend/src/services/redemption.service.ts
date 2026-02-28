/**
 * Redemption Service
 * Business logic for loyalty point redemptions
 */

import mongoose from 'mongoose';
import LoyaltyTransaction from '../models/LoyaltyTransaction';
import RedemptionCatalog from '../models/RedemptionCatalog';
import RedemptionTransaction from '../models/RedemptionTransaction';
import Settings from '../models/Settings';
import User from '../models/User';
import { AppError, roundToTwo } from '../utils';

/**
 * Get current loyalty balance for a customer
 */
export async function getLoyaltyBalance(orgId: string, customerId: string): Promise<number> {
  // Calculate balance from transaction history
  const result = await LoyaltyTransaction.aggregate([
    {
      $match: {
        orgId: new mongoose.Types.ObjectId(orgId),
        customerId: new mongoose.Types.ObjectId(customerId),
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$points' },
      },
    },
  ]);

  return result[0]?.total || 0;
}

/**
 * Redeem points for a catalog item
 */
export async function redeemCatalogItem(
  orgId: string,
  customerId: string,
  catalogItemId: string,
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  }
) {
  // Fetch catalog item
  const catalogItem = await RedemptionCatalog.findOne({
    _id: catalogItemId,
    orgId,
    isActive: true,
  });

  if (!catalogItem) {
    throw new AppError('Redemption item not found or inactive', 404);
  }

  // Check stock
  if (catalogItem.stock != null && catalogItem.stock < 1) {
    throw new AppError('Item is out of stock', 400);
  }

  // Get current balance
  const currentBalance = await getLoyaltyBalance(orgId, customerId);

  if (currentBalance < catalogItem.pointsRequired) {
    throw new AppError(
      `Insufficient points. Required: ${catalogItem.pointsRequired}, Available: ${currentBalance}`,
      400
    );
  }

  // Start transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create redemption
    const [redemption] = await RedemptionTransaction.create(
      [
        {
          orgId,
          customerId,
          catalogItemId: catalogItem._id,
          catalogItemName: catalogItem.name,
          pointsDeducted: catalogItem.pointsRequired,
          cashValue: catalogItem.cashValue,
          status: 'PENDING',
          shippingAddress,
        },
      ],
      { session }
    );

    // Create loyalty transaction (deduct points)
    const balanceAfter = currentBalance - catalogItem.pointsRequired;
    await LoyaltyTransaction.create(
      [
        {
          orgId,
          customerId,
          redemptionId: redemption._id,
          type: 'REDEEMED',
          points: -catalogItem.pointsRequired,
          description: `Redeemed: ${catalogItem.name}`,
          balanceAfter,
        },
      ],
      { session }
    );

    // Update customer balance
    await User.updateOne(
      { _id: customerId },
      { $inc: { loyaltyPoints: -catalogItem.pointsRequired } },
      { session }
    );

    // Decrement stock if applicable
    if (catalogItem.stock != null) {
      await RedemptionCatalog.updateOne(
        { _id: catalogItem._id },
        { $inc: { stock: -1 } },
        { session }
      );
    }

    await session.commitTransaction();
    return redemption;
  } catch (error) {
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
  orgId: string,
  customerId: string,
  points: number
) {
  // Load settings
  const settings = await Settings.findOne({ orgId });

  if (!settings) {
    throw new AppError('Organization settings not found', 404);
  }

  if (!settings.rewardProgramEnabled) {
    throw new AppError('Reward program is disabled', 400);
  }

  // Get current balance
  const currentBalance = await getLoyaltyBalance(orgId, customerId);

  if (currentBalance < points) {
    throw new AppError(
      `Insufficient points. Requested: ${points}, Available: ${currentBalance}`,
      400
    );
  }

  // Calculate cash value
  const cashValue = roundToTwo(points * settings.cashConversionRate);

  // Start transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create redemption
    const [redemption] = await RedemptionTransaction.create(
      [
        {
          orgId,
          customerId,
          catalogItemId: new mongoose.Types.ObjectId(),
          catalogItemName: `Cash Redemption - ${points} points`,
          pointsDeducted: points,
          cashValue,
          status: 'PENDING',
        },
      ],
      { session }
    );

    // Create loyalty transaction (deduct points)
    const balanceAfter = currentBalance - points;
    await LoyaltyTransaction.create(
      [
        {
          orgId,
          customerId,
          redemptionId: redemption._id,
          type: 'REDEEMED',
          points: -points,
          description: `Redeemed ${points} points for $${cashValue}`,
          balanceAfter,
        },
      ],
      { session }
    );

    // Update customer balance
    await User.updateOne(
      { _id: customerId },
      { $inc: { loyaltyPoints: -points } },
      { session }
    );

    await session.commitTransaction();
    return redemption;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}
