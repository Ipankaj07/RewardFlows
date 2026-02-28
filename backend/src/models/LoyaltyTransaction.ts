import mongoose, { Document, Model, Schema } from 'mongoose';

export enum LoyaltyTransactionType {
  EARNED = 'EARNED',
  REDEEMED = 'REDEEMED',
  ADJUSTED = 'ADJUSTED',
  EXPIRED = 'EXPIRED',
  REFUNDED = 'REFUNDED',
}

export interface ILoyaltyTransaction extends Document {
  orgId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  purchaseId?: mongoose.Types.ObjectId;
  redemptionId?: mongoose.Types.ObjectId;
  
  type: LoyaltyTransactionType;
  points: number; // Positive for earned, negative for redeemed
  description: string;
  
  // Balance snapshot after this transaction
  balanceAfter: number;
  
  createdAt: Date;
  updatedAt: Date;
}

const LoyaltyTransactionSchema = new Schema<ILoyaltyTransaction>(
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
    purchaseId: {
      type: Schema.Types.ObjectId,
      ref: 'Purchase',
    },
    redemptionId: {
      type: Schema.Types.ObjectId,
      ref: 'RedemptionTransaction',
    },
    type: {
      type: String,
      enum: Object.values(LoyaltyTransactionType),
      required: true,
    },
    points: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
LoyaltyTransactionSchema.index({ orgId: 1, customerId: 1, createdAt: -1 });
LoyaltyTransactionSchema.index({ orgId: 1, type: 1, createdAt: -1 });
LoyaltyTransactionSchema.index({ orgId: 1, purchaseId: 1 });

export default (mongoose.models.LoyaltyTransaction as Model<ILoyaltyTransaction>) ||
  mongoose.model<ILoyaltyTransaction>('LoyaltyTransaction', LoyaltyTransactionSchema);
