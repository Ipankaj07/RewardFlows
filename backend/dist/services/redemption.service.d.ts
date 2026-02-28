/**
 * Redemption Service
 * Business logic for loyalty point redemptions
 */
import mongoose from 'mongoose';
/**
 * Get current loyalty balance for a customer
 */
export declare function getLoyaltyBalance(orgId: string, customerId: string): Promise<number>;
/**
 * Redeem points for a catalog item
 */
export declare function redeemCatalogItem(orgId: string, customerId: string, catalogItemId: string, shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}): Promise<mongoose.Document<unknown, {}, import("../models/RedemptionTransaction").IRedemptionTransaction, {}, {}> & import("../models/RedemptionTransaction").IRedemptionTransaction & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
/**
 * Redeem points for cash
 */
export declare function redeemPointsForCash(orgId: string, customerId: string, points: number): Promise<mongoose.Document<unknown, {}, import("../models/RedemptionTransaction").IRedemptionTransaction, {}, {}> & import("../models/RedemptionTransaction").IRedemptionTransaction & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=redemption.service.d.ts.map