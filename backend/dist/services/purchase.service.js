"use strict";
/**
 * Purchase Service
 * Business logic for purchase transactions
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPurchase = createPurchase;
exports.getCommissionBalance = getCommissionBalance;
const mongoose_1 = __importDefault(require("mongoose"));
const CommissionTransaction_1 = __importDefault(require("../models/CommissionTransaction"));
const LoyaltyTransaction_1 = __importDefault(require("../models/LoyaltyTransaction"));
const Product_1 = __importDefault(require("../models/Product"));
const Purchase_1 = __importDefault(require("../models/Purchase"));
const Settings_1 = __importDefault(require("../models/Settings"));
const User_1 = __importDefault(require("../models/User"));
const utils_1 = require("../utils");
const redemption_service_1 = require("./redemption.service");
/**
 * Complete purchase creation flow
 */
async function createPurchase(orgId, customerId, consultantId, items, idempotencyKey) {
    // Check for duplicate submission
    if (idempotencyKey) {
        const existing = await Purchase_1.default.findOne({ orgId, idempotencyKey });
        if (existing) {
            return existing;
        }
    }
    // Validate customer
    const customer = await User_1.default.findOne({
        _id: customerId,
        orgId,
        isActive: true,
    });
    if (!customer) {
        throw new utils_1.AppError('Customer not found or inactive', 404);
    }
    // Validate consultant if provided
    let consultant = null;
    if (consultantId) {
        consultant = await User_1.default.findOne({
            _id: consultantId,
            orgId,
            role: 'CONSULTANT',
            isActive: true,
        });
        if (!consultant) {
            throw new utils_1.AppError('Consultant not found or inactive', 404);
        }
    }
    // Load settings
    const settings = await Settings_1.default.findOne({ orgId });
    if (!settings) {
        throw new utils_1.AppError('Organization settings not found', 404);
    }
    // Fetch products
    const productIds = items.map((item) => item.productId);
    const products = await Product_1.default.find({
        _id: { $in: productIds },
        orgId,
        isActive: true,
    });
    if (products.length !== productIds.length) {
        throw new utils_1.AppError('One or more products not found', 404);
    }
    // Build product map
    const productMap = new Map();
    products.forEach((p) => productMap.set(p._id.toString(), p));
    // Calculate items and subtotal
    let subtotal = 0;
    const purchaseItems = items.map((item) => {
        const product = productMap.get(item.productId);
        if (!product) {
            throw new utils_1.AppError(`Product ${item.productId} not found`, 404);
        }
        const itemSubtotal = product.price * item.quantity;
        subtotal += itemSubtotal;
        return {
            productId: product._id,
            productName: product.name,
            quantity: item.quantity,
            unitPrice: product.price,
            subtotal: (0, utils_1.roundToTwo)(itemSubtotal),
        };
    });
    subtotal = (0, utils_1.roundToTwo)(subtotal);
    const total = subtotal;
    // Calculate commission (if consultant)
    let commissionAmount = 0;
    if (consultant) {
        commissionAmount = calculateCommission(total, consultant, products, settings);
    }
    // Calculate loyalty points
    const loyaltyPoints = calculateLoyaltyPoints(total, products, settings);
    // Generate invoice number
    const invoiceNumber = (0, utils_1.generateInvoiceNumber)(settings.invoicePrefix || 'INV', settings.nextInvoiceNumber || 1);
    // Start session for transaction
    const session = await mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // Create purchase
        const [purchase] = await Purchase_1.default.create([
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
        ], { session });
        // Create commission transaction
        if (consultant && commissionAmount > 0) {
            // Get current balance before transaction
            const currentBalance = await getCommissionBalance(orgId, consultantId);
            const balanceAfter = (0, utils_1.roundToTwo)(currentBalance + commissionAmount);
            await CommissionTransaction_1.default.create([
                {
                    orgId,
                    consultantId,
                    purchaseId: purchase._id,
                    type: 'EARNED',
                    amount: commissionAmount,
                    description: `Commission from purchase ${invoiceNumber}`,
                    balanceAfter,
                },
            ], { session });
            // Update consultant balance
            await User_1.default.updateOne({ _id: consultantId }, { $inc: { commissionBalance: commissionAmount } }, { session });
        }
        // Create loyalty transaction
        if (loyaltyPoints > 0) {
            // Get current loyalty balance
            const currentLoyaltyBalance = await (0, redemption_service_1.getLoyaltyBalance)(orgId, customerId);
            const balanceAfterLoyalty = currentLoyaltyBalance + loyaltyPoints;
            await LoyaltyTransaction_1.default.create([
                {
                    orgId,
                    customerId,
                    purchaseId: purchase._id,
                    type: 'EARNED',
                    points: loyaltyPoints,
                    description: `Points earned from purchase ${invoiceNumber}`,
                    balanceAfter: balanceAfterLoyalty,
                },
            ], { session });
            // Update customer points
            await User_1.default.updateOne({ _id: customerId }, { $inc: { loyaltyPoints } }, { session });
        }
        // Increment invoice number
        await Settings_1.default.updateOne({ orgId }, { $inc: { nextInvoiceNumber: 1 } }, { session });
        await session.commitTransaction();
        return purchase;
    }
    catch (error) {
        await session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
}
/**
 * Calculate commission based on hierarchy
 */
function calculateCommission(purchaseTotal, consultant, products, settings) {
    // Priority 1: Consultant override
    if (consultant.commissionOverride != null) {
        return (0, utils_1.roundToTwo)((purchaseTotal * consultant.commissionOverride) / 100);
    }
    // Priority 2: Product-specific commissions
    const productCommissions = products
        .map((p) => p.commissionPercentage)
        .filter((c) => c !== undefined && c !== null);
    if (productCommissions.length === products.length && productCommissions.length > 0) {
        const avgCommission = productCommissions.reduce((sum, c) => sum + c, 0) / productCommissions.length;
        return (0, utils_1.roundToTwo)((purchaseTotal * avgCommission) / 100);
    }
    // Priority 3: Level multiplier
    let commissionPercentage = settings.baseCommissionPercentage;
    if (consultant.consultantLevel) {
        const multiplier = settings.consultantLevelMultipliers?.[consultant.consultantLevel] || 1.0;
        commissionPercentage *= multiplier;
    }
    return (0, utils_1.roundToTwo)((purchaseTotal * commissionPercentage) / 100);
}
/**
 * Calculate loyalty points
 */
function calculateLoyaltyPoints(purchaseTotal, products, settings) {
    if (!settings.rewardProgramEnabled) {
        return 0;
    }
    // Check for product-specific overrides
    const hasOverrides = products.some((p) => p.loyaltyPointsOverride);
    if (hasOverrides) {
        return Math.floor(products.reduce((sum, p) => sum + (p.loyaltyPointsOverride || 0), 0));
    }
    // Default calculation
    return Math.floor((purchaseTotal / 100) * settings.pointsPer100);
}
/**
 * Get commission balance for a consultant
 */
async function getCommissionBalance(orgId, consultantId) {
    const lastTransaction = await CommissionTransaction_1.default.findOne({
        orgId,
        consultantId,
    })
        .sort({ createdAt: -1 })
        .select('balanceAfter')
        .lean();
    return lastTransaction?.balanceAfter || 0;
}
//# sourceMappingURL=purchase.service.js.map