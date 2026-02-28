import mongoose, { Document } from 'mongoose';
export interface IProduct extends Document {
    orgId: mongoose.Types.ObjectId;
    name: string;
    sku: string;
    description?: string;
    price: number;
    commissionPercentage?: number;
    loyaltyPointsOverride?: number;
    category?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IProduct, {}, {}, {}, mongoose.Document<unknown, {}, IProduct, {}, {}> & IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Product.d.ts.map