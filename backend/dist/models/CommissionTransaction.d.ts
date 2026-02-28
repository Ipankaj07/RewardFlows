import mongoose, { Document } from 'mongoose';
export declare enum CommissionTransactionType {
    EARNED = "EARNED",
    ADJUSTED = "ADJUSTED",
    PAID_OUT = "PAID_OUT",
    REFUNDED = "REFUNDED"
}
export interface ICommissionTransaction extends Document {
    orgId: mongoose.Types.ObjectId;
    consultantId: mongoose.Types.ObjectId;
    purchaseId?: mongoose.Types.ObjectId;
    payoutRequestId?: mongoose.Types.ObjectId;
    type: CommissionTransactionType;
    amount: number;
    description: string;
    balanceAfter: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ICommissionTransaction, {}, {}, {}, mongoose.Document<unknown, {}, ICommissionTransaction, {}, {}> & ICommissionTransaction & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=CommissionTransaction.d.ts.map