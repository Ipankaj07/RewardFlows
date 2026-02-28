"use strict";
/**
 * Redemption Service
 * Business logic for loyalty point redemptions
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLoyaltyBalance = getLoyaltyBalance;
exports.redeemCatalogItem = redeemCatalogItem;
exports.redeemPointsForCash = redeemPointsForCash;
const mongoose_1 = __importDefault(require("mongoose"));
const LoyaltyTransaction_1 = __importDefault(require("../models/LoyaltyTransaction"));
const RedemptionCatalog_1 = __importDefault(require("../models/RedemptionCatalog"));
const RedemptionTransaction_1 = __importDefault(require("../models/RedemptionTransaction"));
const Settings_1 = __importDefault(require("../models/Settings"));
const User_1 = __importDefault(require("../models/User"));
const utils_1 = require("../utils");
/**
 * Get current loyalty balance for a customer
 */
async function getLoyaltyBalance(orgId, customerId) {
    // Calculate balance from transaction history
    const result = await LoyaltyTransaction_1.default.aggregate([
        {
            $match: {
                orgId: new mongoose_1.default.Types.ObjectId(orgId),
                customerId: new mongoose_1.default.Types.ObjectId(customerId),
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
async function redeemCatalogItem(orgId, customerId, catalogItemId, shippingAddress) {
    // Fetch catalog item
    const catalogItem = await RedemptionCatalog_1.default.findOne({
        _id: catalogItemId,
        orgId,
        isActive: true,
    });
    if (!catalogItem) {
        throw new utils_1.AppError('Redemption item not found or inactive', 404);
    }
    // Check stock
    if (catalogItem.stock != null && catalogItem.stock < 1) {
        throw new utils_1.AppError('Item is out of stock', 400);
    }
    // Get current balance
    const currentBalance = await getLoyaltyBalance(orgId, customerId);
    if (currentBalance < catalogItem.pointsRequired) {
        throw new utils_1.AppError(`Insufficient points. Required: ${catalogItem.pointsRequired}, Available: ${currentBalance}`, 400);
    }
    // Start transaction
    const session = await mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // Create redemption
        const [redemption] = await RedemptionTransaction_1.default.create([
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
        ], { session });
        // Create loyalty transaction (deduct points)
        const balanceAfter = currentBalance - catalogItem.pointsRequired;
        await LoyaltyTransaction_1.default.create([
            {
                orgId,
                customerId,
                redemptionId: redemption._id,
                type: 'REDEEMED',
                points: -catalogItem.pointsRequired,
                description: `Redeemed: ${catalogItem.name}`,
                balanceAfter,
            },
        ], { session });
        // Update customer balance
        await User_1.default.updateOne({ _id: customerId }, { $inc: { loyaltyPoints: -catalogItem.pointsRequired } }, { session });
        // Decrement stock if applicable
        if (catalogItem.stock != null) {
            await RedemptionCatalog_1.default.updateOne({ _id: catalogItem._id }, { $inc: { stock: -1 } }, { session });
        }
        await session.commitTransaction();
        return redemption;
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
 * Redeem points for cash
 */
async function redeemPointsForCash(orgId, customerId, points) {
    // Load settings
    const settings = await Settings_1.default.findOne({ orgId });
    if (!settings) {
        throw new utils_1.AppError('Organization settings not found', 404);
    }
    if (!settings.rewardProgramEnabled) {
        throw new utils_1.AppError('Reward program is disabled', 400);
    }
    // Get current balance
    const currentBalance = await getLoyaltyBalance(orgId, customerId);
    if (currentBalance < points) {
        throw new utils_1.AppError(`Insufficient points. Requested: ${points}, Available: ${currentBalance}`, 400);
    }
    // Calculate cash value
    const cashValue = (0, utils_1.roundToTwo)(points * settings.cashConversionRate);
    // Start transaction
    const session = await mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // Create redemption
        const [redemption] = await RedemptionTransaction_1.default.create([
            {
                orgId,
                customerId,
                catalogItemId: new mongoose_1.default.Types.ObjectId(),
                catalogItemName: `Cash Redemption - ${points} points`,
                pointsDeducted: points,
                cashValue,
                status: 'PENDING',
            },
        ], { session });
        // Create loyalty transaction (deduct points)
        const balanceAfter = currentBalance - points;
        await LoyaltyTransaction_1.default.create([
            {
                orgId,
                customerId,
                redemptionId: redemption._id,
                type: 'REDEEMED',
                points: -points,
                description: `Redeemed ${points} points for $${cashValue}`,
                balanceAfter,
            },
        ], { session });
        // Update customer balance
        await User_1.default.updateOne({ _id: customerId }, { $inc: { loyaltyPoints: -points } }, { session });
        await session.commitTransaction();
        return redemption;
    }
    catch (error) {
        await session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
}
//# sourceMappingURL=redemption.service.js.map