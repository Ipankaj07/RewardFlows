import mongoose, { Document } from 'mongoose';
export interface ISettings extends Document {
    orgId: mongoose.Types.ObjectId;
    organizationName: string;
    organizationAddress: string;
    organizationCity: string;
    organizationState: string;
    organizationZip: string;
    organizationCountry: string;
    organizationPhone: string;
    organizationEmail: string;
    organizationGST: string;
    organizationLogo: string;
    currency: 'USD' | 'INR' | 'GBP' | 'EUR';
    baseCommissionPercentage: number;
    consultantLevelMultipliers: {
        bronze: number;
        silver: number;
        gold: number;
        platinum: number;
    };
    rewardProgramEnabled: boolean;
    pointsPer100: number;
    cashConversionRate: number;
    defaultTaxRate: number;
    invoicePrefix: string;
    nextInvoiceNumber: number;
    minimumPayoutAmount: number;
    payoutProcessingDays: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ISettings, {}, {}, {}, mongoose.Document<unknown, {}, ISettings, {}, {}> & ISettings & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Settings.d.ts.map