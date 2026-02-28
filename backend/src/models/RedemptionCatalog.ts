import mongoose, { Document, Model, Schema } from 'mongoose';

export enum RedemptionItemType {
  CASH = 'CASH',
  PRODUCT = 'PRODUCT',
  VOUCHER = 'VOUCHER',
}

export interface IRedemptionCatalog extends Document {
  orgId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  type: RedemptionItemType;
  pointsRequired: number;
  cashValue?: number; // For cash redemptions
  imageUrl?: string;
  isActive: boolean;
  stock?: number; // For physical products
  createdAt: Date;
  updatedAt: Date;
}

const RedemptionCatalogSchema = new Schema<IRedemptionCatalog>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(RedemptionItemType),
      required: true,
    },
    pointsRequired: {
      type: Number,
      required: true,
      min: 0,
    },
    cashValue: {
      type: Number,
      min: 0,
    },
    imageUrl: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
RedemptionCatalogSchema.index({ orgId: 1, isActive: 1 });
RedemptionCatalogSchema.index({ orgId: 1, type: 1 });

export default (mongoose.models.RedemptionCatalog as Model<IRedemptionCatalog>) ||
  mongoose.model<IRedemptionCatalog>('RedemptionCatalog', RedemptionCatalogSchema);
