import mongoose, { Document, Model, Schema } from 'mongoose';

export enum RedemptionStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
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

const RedemptionTransactionSchema = new Schema<IRedemptionTransaction>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    catalogItemId: {
      type: Schema.Types.ObjectId,
      ref: 'RedemptionCatalog',
      required: true,
    },
    catalogItemName: {
      type: String,
      required: true,
    },
    pointsDeducted: {
      type: Number,
      required: true,
      min: 0,
    },
    cashValue: {
      type: Number,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(RedemptionStatus),
      default: RedemptionStatus.PENDING,
    },
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    trackingNumber: {
      type: String,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
RedemptionTransactionSchema.index({ orgId: 1, customerId: 1, createdAt: -1 });
RedemptionTransactionSchema.index({ orgId: 1, status: 1, createdAt: -1 });

export default (mongoose.models.RedemptionTransaction as Model<IRedemptionTransaction>) ||
  mongoose.model<IRedemptionTransaction>('RedemptionTransaction', RedemptionTransactionSchema);
