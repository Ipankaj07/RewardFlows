import mongoose, { Document } from 'mongoose';
export declare enum LoyaltyTransactionType {
    EARNED = "EARNED",
    REDEEMED = "REDEEMED",
    ADJUSTED = "ADJUSTED",
    EXPIRED = "EXPIRED",
    REFUNDED = "REFUNDED"
}
export interface ILoyaltyTransaction extends Document {
    orgId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    purchaseId?: mongoose.Types.ObjectId;
    redemptionId?: mongoose.Types.ObjectId;
    type: LoyaltyTransactionType;
    points: number;
    description: string;
    balanceAfter: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ILoyaltyTransaction, {}, {}, {}, mongoose.Document<unknown, {}, ILoyaltyTransaction, {}, {}> & ILoyaltyTransaction & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=LoyaltyTransaction.d.ts.map