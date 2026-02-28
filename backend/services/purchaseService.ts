import mongoose from 'mongoose';
import { ApiError, generateInvoiceNumber, roundToTwo } from '../lib/helpers';
import CommissionTransaction, { CommissionTransactionType } from '../models/CommissionTransaction';
import LoyaltyTransaction, { LoyaltyTransactionType } from '../models/LoyaltyTransaction';
import Product, { IProduct } from '../models/Product';
import Purchase, { IPurchase, PurchaseStatus } from '../models/Purchase';
import Settings, { ISettings } from '../models/Settings';
import User, { IUser } from '../models/User';

interface PurchaseItem {
  productId: string;
  quantity: number;
}

interface CreatePurchaseDTO {
  orgId: string;
  customerId: string;
  consultantId: string;
  items: PurchaseItem[];
  tax?: number;
  discount?: number;
  notes?: string;
  idempotencyKey?: string;
}

interface PurchaseResultDTO {
  purchase: IPurchase;
  commissionTransaction: any;
  loyaltyTransaction: any;
}

/**
 * Complete purchase creation flow
 * This is the main business logic that handles:
 * 1. Validation
 * 2. Calculation
 * 3. Transaction creation
 * All in a single synchronous API call
 */
export async function createPurchase(
  data: CreatePurchaseDTO
): Promise<PurchaseResultDTO> {
  // Check for duplicate submission using idempotency key
  if (data.idempotencyKey) {
    const existing = await Purchase.findOne({
      idempotencyKey: data.idempotencyKey,
    });

    if (existing) {
      throw new ApiError('Duplicate purchase submission detected', 409);
    }
  }

  // Validate customer exists and belongs to org
  const customer = await User.findOne({
    _id: data.customerId,
    orgId: data.orgId,
    role: 'CUSTOMER',
    isActive: true,
  });

  if (!customer) {
    throw new ApiError('Customer not found or inactive', 404);
  }

  // Validate consultant exists and belongs to org
  const consultant = await User.findOne({
    _id: data.consultantId,
    orgId: data.orgId,
    role: 'CONSULTANT',
    isActive: true,
  });

  if (!consultant) {
    throw new ApiError('Consultant not found or inactive', 404);
  }

  // Load organization settings
  const settings = await Settings.findOne({ orgId: data.orgId });

  if (!settings) {
    throw new ApiError('Organization settings not found', 404);
  }

  // Fetch all products
  const productIds = data.items.map((item) => item.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    orgId: data.orgId,
    isActive: true,
  });

  if (products.length !== productIds.length) {
    throw new ApiError('One or more products not found', 404);
  }

  // Build product map for quick lookup
  const productMap = new Map<string, IProduct>();
  products.forEach((p) => productMap.set(p._id.toString(), p));

  // Calculate purchase items and subtotal
  let subtotal = 0;
  const purchaseItems = data.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new ApiError(`Product ${item.productId} not found`, 404);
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

  // Apply tax and discount
  const tax = data.tax || 0;
  const discount = data.discount || 0;
  const total = roundToTwo(subtotal + tax - discount);

  // Calculate commission
  const commissionAmount = calculateCommission(
    total,
    consultant,
    products,
    settings
  );

  // Calculate loyalty points
  const loyaltyPoints = calculateLoyaltyPoints(total, products, settings);

  // Generate invoice number
  const invoiceNumber = generateInvoiceNumber(
    settings.invoicePrefix,
    settings.nextInvoiceNumber
  );

  // Start MongoDB session for transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create purchase
    const purchase = new Purchase({
      orgId: data.orgId,
      customerId: data.customerId,
      consultantId: data.consultantId,
      items: purchaseItems,
      subtotal,
      tax,
      discount,
      total,
      commissionAmount,
      loyaltyPointsEarned: loyaltyPoints,
      status: PurchaseStatus.COMPLETED,
      invoiceNumber,
      notes: data.notes,
      idempotencyKey: data.idempotencyKey,
    });

    await purchase.save({ session });

    // Get current commission balance
    const currentCommissionBalance = await getCommissionBalance(
      data.orgId,
      data.consultantId
    );

    // Create commission transaction
    const commissionTransaction = new CommissionTransaction({
      orgId: data.orgId,
      consultantId: data.consultantId,
      purchaseId: purchase._id,
      type: CommissionTransactionType.EARNED,
      amount: commissionAmount,
      description: `Commission from purchase ${invoiceNumber}`,
      balanceAfter: roundToTwo(currentCommissionBalance + commissionAmount),
    });

    await commissionTransaction.save({ session });

    // Get current loyalty balance
    const currentLoyaltyBalance = await getLoyaltyBalance(
      data.orgId,
      data.customerId
    );

    // Create loyalty transaction
    const loyaltyTransaction = new LoyaltyTransaction({
      orgId: data.orgId,
      customerId: data.customerId,
      purchaseId: purchase._id,
      type: LoyaltyTransactionType.EARNED,
      points: loyaltyPoints,
      description: `Points earned from purchase ${invoiceNumber}`,
      balanceAfter: Math.floor(currentLoyaltyBalance + loyaltyPoints),
    });

    await loyaltyTransaction.save({ session });

    // Increment invoice number for next purchase
    await Settings.updateOne(
      { orgId: data.orgId },
      { $inc: { nextInvoiceNumber: 1 } },
      { session }
    );

    // Commit transaction
    await session.commitTransaction();

    return {
      purchase,
      commissionTransaction,
      loyaltyTransaction,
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
 * Calculate commission based on multi-level hierarchy:
 * 1. Consultant-specific override
 * 2. Product-specific commission
 * 3. Consultant level multiplier × base commission
 * 4. Base commission
 */
export function calculateCommission(
  purchaseTotal: number,
  consultant: IUser,
  products: IProduct[],
  settings: ISettings
): number {
  // Priority 1: Consultant has override percentage
  if (
    consultant.commissionOverride !== undefined &&
    consultant.commissionOverride !== null
  ) {
    return roundToTwo((purchaseTotal * consultant.commissionOverride) / 100);
  }

  // Priority 2: Check if all products have the same commission percentage
  const productCommissions = products
    .map((p) => p.commissionPercentage)
    .filter((c): c is number => c !== undefined && c !== null);

  if (productCommissions.length === products.length && productCommissions.length > 0) {
    // All products have commission defined
    const avgCommission =
      productCommissions.reduce((sum, c) => sum + c, 0) /
      productCommissions.length;
    return roundToTwo((purchaseTotal * avgCommission) / 100);
  }

  // Priority 3: Consultant level multiplier
  let commissionPercentage = settings.baseCommissionPercentage;

  if (consultant.consultantLevel) {
    const multiplier =
      settings.consultantLevelMultipliers[consultant.consultantLevel] || 1.0;
    commissionPercentage = commissionPercentage * multiplier;
  }

  // Calculate and return
  return roundToTwo((purchaseTotal * commissionPercentage) / 100);
}

/**
 * Calculate loyalty points based on purchase total
 * Supports product-specific point overrides
 */
export function calculateLoyaltyPoints(
  purchaseTotal: number,
  products: IProduct[],
  settings: ISettings
): number {
  // Check if reward program is enabled
  if (!settings.rewardProgramEnabled) {
    return 0;
  }

  // Check for product-specific point overrides
  const hasOverrides = products.some((p) => p.loyaltyPointsOverride);

  if (hasOverrides) {
    // Sum up product-specific points
    return Math.floor(
      products.reduce((sum, p) => {
        return sum + (p.loyaltyPointsOverride || 0);
      }, 0)
    );
  }

  // Default calculation: points per $100 spent
  const points = (purchaseTotal / 100) * settings.pointsPer100;
  return Math.floor(points); // Always return whole numbers
}

/**
 * Get current commission balance for a consultant
 */
export async function getCommissionBalance(
  orgId: string,
  consultantId: string
): Promise<number> {
  const result = await CommissionTransaction.aggregate([
    {
      $match: {
        orgId: new mongoose.Types.ObjectId(orgId),
        consultantId: new mongoose.Types.ObjectId(consultantId),
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' },
      },
    },
  ]);

  return result.length > 0 ? roundToTwo(result[0].total) : 0;
}

/**
 * Get current loyalty points balance for a customer
 */
export async function getLoyaltyBalance(
  orgId: string,
  customerId: string
): Promise<number> {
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

  return result.length > 0 ? Math.floor(result[0].total) : 0;
}

/**
 * Get commission transaction history
 */
export async function getCommissionTransactions(
  orgId: string,
  consultantId: string,
  limit: number = 50,
  skip: number = 0
) {
  const transactions = await CommissionTransaction.find({
    orgId,
    consultantId,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .lean();

  const total = await CommissionTransaction.countDocuments({
    orgId,
    consultantId,
  });

  return {
    transactions,
    total,
    hasMore: skip + limit < total,
  };
}

/**
 * Get loyalty transaction history
 */
export async function getLoyaltyTransactions(
  orgId: string,
  customerId: string,
  limit: number = 50,
  skip: number = 0
) {
  const transactions = await LoyaltyTransaction.find({
    orgId,
    customerId,
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .lean();

  const total = await LoyaltyTransaction.countDocuments({
    orgId,
    customerId,
  });

  return {
    transactions,
    total,
    hasMore: skip + limit < total,
  };
}
