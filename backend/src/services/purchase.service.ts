/**
 * Purchase Service
 * Business logic for purchase transactions
 */

import mongoose from 'mongoose';
import CommissionTransaction from '../models/CommissionTransaction';
import LoyaltyTransaction from '../models/LoyaltyTransaction';
import Product, { IProduct } from '../models/Product';
import Purchase, { IPurchase } from '../models/Purchase';
import Settings, { ISettings } from '../models/Settings';
import User, { IUser } from '../models/User';
import { AppError, generateInvoiceNumber, roundToTwo } from '../utils';
import { getLoyaltyBalance } from './redemption.service';

interface PurchaseItem {
  productId: string;
  quantity: number;
}

/**
 * Complete purchase creation flow
 */
export async function createPurchase(
  orgId: string,
  customerId: string,
  consultantId: string | undefined,
  items: PurchaseItem[],
  idempotencyKey: string
): Promise<IPurchase> {
  // Check for duplicate submission
  if (idempotencyKey) {
    const existing = await Purchase.findOne({ orgId, idempotencyKey });
    if (existing) {
      return existing;
    }
  }

  // Validate customer
  const customer = await User.findOne({
    _id: customerId,
    orgId,
    isActive: true,
  });

  if (!customer) {
    throw new AppError('Customer not found or inactive', 404);
  }

  // Validate consultant if provided
  let consultant: IUser | null = null;
  if (consultantId) {
    consultant = await User.findOne({
      _id: consultantId,
      orgId,
      role: 'CONSULTANT',
      isActive: true,
    });

    if (!consultant) {
      throw new AppError('Consultant not found or inactive', 404);
    }
  }

  // Load settings
  const settings = await Settings.findOne({ orgId });
  if (!settings) {
    throw new AppError('Organization settings not found', 404);
  }

  // Fetch products
  const productIds = items.map((item) => item.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    orgId,
    isActive: true,
  });

  if (products.length !== productIds.length) {
    throw new AppError('One or more products not found', 404);
  }

  // Build product map
  const productMap = new Map<string, IProduct>();
  products.forEach((p) => productMap.set(p._id.toString(), p));

  // Calculate items and subtotal
  let subtotal = 0;
  const purchaseItems = items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new AppError(`Product ${item.productId} not found`, 404);
    }

    const itemSubtotal = product.price * item.quantity;
    subtotal += itemSubtotal;

    return {
      productId: product._id,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: product.price,
      subtotal: roundToTwo(itemSubtotal),
    };
  });

  subtotal = roundToTwo(subtotal);
  const total = subtotal;

  // Calculate commission (if consultant)
  let commissionAmount = 0;
  if (consultant) {
    commissionAmount = calculateCommission(total, consultant, products, settings);
  }

  // Calculate loyalty points
  const loyaltyPoints = calculateLoyaltyPoints(total, products, settings);

  // Generate invoice number
  const invoiceNumber = generateInvoiceNumber(
    settings.invoicePrefix || 'INV',
    settings.nextInvoiceNumber || 1
  );

  // Start session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create purchase
    const [purchase] = await Purchase.create(
      [
        {
          orgId,
          customerId,
          consultantId,
          items: purchaseItems,
          subtotal,
          total,
          commissionAmount,
          loyaltyPointsEarned: loyaltyPoints,
          status: 'COMPLETED',
          invoiceNumber,
          idempotencyKey,
        },
      ],
      { session }
    );

    // Create commission transaction
    if (consultant && commissionAmount > 0) {
      // Get current balance before transaction
      const currentBalance = await getCommissionBalance(orgId, consultantId as string);
      const balanceAfter = roundToTwo(currentBalance + commissionAmount);

      await CommissionTransaction.create(
        [
          {
            orgId,
            consultantId,
            purchaseId: purchase._id,
            type: 'EARNED',
            amount: commissionAmount,
            description: `Commission from purchase ${invoiceNumber}`,
            balanceAfter,
          },
        ],
        { session }
      );

      // Update consultant balance
      await User.updateOne(
        { _id: consultantId },
        { $inc: { commissionBalance: commissionAmount } },
        { session }
      );
    }

    // Create loyalty transaction
    if (loyaltyPoints > 0) {
      // Get current loyalty balance
      const currentLoyaltyBalance = await getLoyaltyBalance(orgId, customerId);
      const balanceAfterLoyalty = currentLoyaltyBalance + loyaltyPoints;

      await LoyaltyTransaction.create(
        [
          {
            orgId,
            customerId,
            purchaseId: purchase._id,
            type: 'EARNED',
            points: loyaltyPoints,
            description: `Points earned from purchase ${invoiceNumber}`,
            balanceAfter: balanceAfterLoyalty,
          },
        ],
        { session }
      );

      // Update customer points
      await User.updateOne(
        { _id: customerId },
        { $inc: { loyaltyPoints } },
        { session }
      );
    }

    // Increment invoice number
    await Settings.updateOne(
      { orgId },
      { $inc: { nextInvoiceNumber: 1 } },
      { session }
    );

    await session.commitTransaction();
    return purchase;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

/**
 * Calculate commission based on hierarchy
 */
function calculateCommission(
  purchaseTotal: number,
  consultant: IUser,
  products: IProduct[],
  settings: ISettings
): number {
  // Priority 1: Consultant override
  if (consultant.commissionOverride != null) {
    return roundToTwo((purchaseTotal * consultant.commissionOverride) / 100);
  }

  // Priority 2: Product-specific commissions
  const productCommissions = products
    .map((p) => p.commissionPercentage)
    .filter((c): c is number => c !== undefined && c !== null);

  if (productCommissions.length === products.length && productCommissions.length > 0) {
    const avgCommission =
      productCommissions.reduce((sum, c) => sum + c, 0) / productCommissions.length;
    return roundToTwo((purchaseTotal * avgCommission) / 100);
  }

  // Priority 3: Level multiplier
  let commissionPercentage = settings.baseCommissionPercentage;
  if (consultant.consultantLevel) {
    const multiplier =
      settings.consultantLevelMultipliers?.[consultant.consultantLevel] || 1.0;
    commissionPercentage *= multiplier;
  }

  return roundToTwo((purchaseTotal * commissionPercentage) / 100);
}

/**
 * Calculate loyalty points
 */
function calculateLoyaltyPoints(
  purchaseTotal: number,
  products: IProduct[],
  settings: ISettings
): number {
  if (!settings.rewardProgramEnabled) {
    return 0;
  }

  // Check for product-specific overrides
  const hasOverrides = products.some((p) => p.loyaltyPointsOverride);
  if (hasOverrides) {
    return Math.floor(
      products.reduce((sum, p) => sum + (p.loyaltyPointsOverride || 0), 0)
    );
  }

  // Default calculation
  return Math.floor((purchaseTotal / 100) * settings.pointsPer100);
}

/**
 * Get commission balance for a consultant
 */
export async function getCommissionBalance(
  orgId: string,
  consultantId: string
): Promise<number> {
  const lastTransaction = await CommissionTransaction.findOne({
    orgId,
    consultantId,
  })
    .sort({ createdAt: -1 })
    .select('balanceAfter')
    .lean();

  return lastTransaction?.balanceAfter || 0;
}
