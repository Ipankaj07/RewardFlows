import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ISettings extends Document {
  orgId: mongoose.Types.ObjectId;
  
  // Organization Details (for invoices)
  organizationName: string;
  organizationAddress: string;
  organizationCity: string;
  organizationState: string;
  organizationZip: string;
  organizationCountry: string;
  organizationPhone: string;
  organizationEmail: string;
  organizationGST: string; // GST/Tax ID
  organizationLogo: string; // URL to logo
  
  // Currency Settings
  currency: 'USD' | 'INR' | 'GBP' | 'EUR';
  
  // Commission Settings
  baseCommissionPercentage: number;
  consultantLevelMultipliers: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  
  // Loyalty Settings
  rewardProgramEnabled: boolean;
  pointsPer100: number; // Points earned per $100 spent
  cashConversionRate: number; // Dollar value per point (e.g., 0.01 = $0.01 per point)
  
  // Tax Settings
  defaultTaxRate: number; // Percentage
  
  // Invoice Settings
  invoicePrefix: string;
  nextInvoiceNumber: number;
  
  // Payout Settings
  minimumPayoutAmount: number;
  payoutProcessingDays: number; // Days to process payout after request
  
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      unique: true,
      index: true,
    },
    // Organization Details
    organizationName: {
      type: String,
      default: '',
      trim: true,
    },
    organizationAddress: {
      type: String,
      default: '',
      trim: true,
    },
    organizationCity: {
      type: String,
      default: '',
      trim: true,
    },
    organizationState: {
      type: String,
      default: '',
      trim: true,
    },
    organizationZip: {
      type: String,
      default: '',
      trim: true,
    },
    organizationCountry: {
      type: String,
      default: '',
      trim: true,
    },
    organizationPhone: {
      type: String,
      default: '',
      trim: true,
    },
    organizationEmail: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    organizationGST: {
      type: String,
      default: '',
      trim: true,
    },
    organizationLogo: {
      type: String,
      default: '',
      trim: true,
    },
    currency: {
      type: String,
      enum: ['USD', 'INR', 'GBP', 'EUR'],
      default: 'USD',
    },
    baseCommissionPercentage: {
      type: Number,
      required: true,
      default: 10,
      min: 0,
      max: 100,
    },
    consultantLevelMultipliers: {
      bronze: {
        type: Number,
        default: 1.0,
        min: 0,
      },
      silver: {
        type: Number,
        default: 1.2,
        min: 0,
      },
      gold: {
        type: Number,
        default: 1.5,
        min: 0,
      },
      platinum: {
        type: Number,
        default: 2.0,
        min: 0,
      },
    },
    rewardProgramEnabled: {
      type: Boolean,
      default: true,
    },
    pointsPer100: {
      type: Number,
      default: 10,
      min: 0,
    },
    cashConversionRate: {
      type: Number,
      default: 0.01, // $0.01 per point
      min: 0,
    },
    defaultTaxRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    invoicePrefix: {
      type: String,
      default: 'INV',
      trim: true,
      uppercase: true,
    },
    nextInvoiceNumber: {
      type: Number,
      default: 1000,
      min: 1,
    },
    minimumPayoutAmount: {
      type: Number,
      default: 50,
      min: 0,
    },
    payoutProcessingDays: {
      type: Number,
      default: 7,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Only one settings document per organization
SettingsSchema.index({ orgId: 1 }, { unique: true });

export default (mongoose.models.Settings as Model<ISettings>) ||
  mongoose.model<ISettings>('Settings', SettingsSchema);
