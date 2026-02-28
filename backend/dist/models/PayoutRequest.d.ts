import mongoose, { Document } from 'mongoose';
export declare enum PayoutStatus {
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED",
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED"
}
export declare enum PayoutMethod {
    BANK_TRANSFER = "BANK_TRANSFER",
    CHECK = "CHECK",
    PAYPAL = "PAYPAL",
    CASH = "CASH"
}
export interface IPayoutRequest extends Document {
    orgId: mongoose.Types.ObjectId;
    consultantId: mongoose.Types.ObjectId;
    amount: number;
    method: PayoutMethod;
    status: PayoutStatus;
    bankDetails?: {
        accountName: string;
        accountNumber: string;
        routingNumber: string;
        bankName: string;
    };
    paypalEmail?: string;
    checkAddress?: string;
    requestedDate: Date;
    processedDate?: Date;
    completedDate?: Date;
    notes?: string;
    adminNotes?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IPayoutRequest, {}, {}, {}, mongoose.Document<unknown, {}, IPayoutRequest, {}, {}> & IPayoutRequest & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=PayoutRequest.d.ts.map