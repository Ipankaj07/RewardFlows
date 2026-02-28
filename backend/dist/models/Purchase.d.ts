import mongoose, { Document } from 'mongoose';
export declare enum PurchaseStatus {
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
    REFUNDED = "REFUNDED"
}
export interface IPurchaseItem {
    productId: mongoose.Types.ObjectId;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}
export interface IPurchase extends Document {
    orgId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    consultantId: mongoose.Types.ObjectId;
    items: IPurchaseItem[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    commissionAmount: number;
    loyaltyPointsEarned: number;
    status: PurchaseStatus;
    invoiceNumber: string;
    notes?: string;
    idempotencyKey?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IPurchase, {}, {}, {}, mongoose.Document<unknown, {}, IPurchase, {}, {}> & IPurchase & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Purchase.d.ts.map