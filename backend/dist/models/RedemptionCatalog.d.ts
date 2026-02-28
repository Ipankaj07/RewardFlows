import mongoose, { Document } from 'mongoose';
export declare enum RedemptionItemType {
    CASH = "CASH",
    PRODUCT = "PRODUCT",
    VOUCHER = "VOUCHER"
}
export interface IRedemptionCatalog extends Document {
    orgId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    type: RedemptionItemType;
    pointsRequired: number;
    cashValue?: number;
    imageUrl?: string;
    isActive: boolean;
    stock?: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IRedemptionCatalog, {}, {}, {}, mongoose.Document<unknown, {}, IRedemptionCatalog, {}, {}> & IRedemptionCatalog & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=RedemptionCatalog.d.ts.map