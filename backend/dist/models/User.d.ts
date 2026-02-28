import mongoose, { Document } from 'mongoose';
export declare enum UserRole {
    ADMIN = "ADMIN",
    CONSULTANT = "CONSULTANT",
    CUSTOMER = "CUSTOMER"
}
export interface IUser extends Document {
    orgId: mongoose.Types.ObjectId;
    mobile: string;
    email?: string;
    password: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    phone?: string;
    isActive: boolean;
    consultantLevel?: 'bronze' | 'silver' | 'gold' | 'platinum';
    commissionOverride?: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=User.d.ts.map