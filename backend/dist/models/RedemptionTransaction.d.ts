import mongoose, { Document } from 'mongoose';
export declare enum RedemptionStatus {
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    SHIPPED = "SHIPPED",
    DELIVERED = "DELIVERED"
}
export interface IRedemptionTransaction extends Document {
    orgId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    catalogItemId: mongoose.Types.ObjectId;
    catalogItemName: string;
    pointsDeducted: number;
    cashValue?: number;
    status: RedemptionStatus;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    trackingNumber?: string;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IRedemptionTransaction, {}, {}, {}, mongoose.Document<unknown, {}, IRedemptionTransaction, {}, {}> & IRedemptionTransaction & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=RedemptionTransaction.d.ts.map