import mongoose, { Document, Model, Schema } from 'mongoose';

export enum CommissionTransactionType {
  EARNED = 'EARNED',
  ADJUSTED = 'ADJUSTED',
  PAID_OUT = 'PAID_OUT',
  REFUNDED = 'REFUNDED',
}

export interface ICommissionTransaction extends Document {
  orgId: mongoose.Types.ObjectId;
  consultantId: mongoose.Types.ObjectId;
  purchaseId?: mongoose.Types.ObjectId;
  payoutRequestId?: mongoose.Types.ObjectId;
  
  type: CommissionTransactionType;
  amount: number; // Positive for earned, negative for payout
  description: string;
  
  // Balance snapshot after this transaction
  balanceAfter: number;
  
  createdAt: Date;
  updatedAt: Date;
}

const CommissionTransactionSchema = new Schema<ICommissionTransaction>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    consultantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    purchaseId: {
      type: Schema.Types.ObjectId,
      ref: 'Purchase',
    },
    payoutRequestId: {
      type: Schema.Types.ObjectId,
      ref: 'PayoutRequest',
    },
    type: {
      type: String,
      enum: Object.values(CommissionTransactionType),
      required: true,
    },
    amount: {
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
CommissionTransactionSchema.index({ orgId: 1, consultantId: 1, createdAt: -1 });
CommissionTransactionSchema.index({ orgId: 1, type: 1, createdAt: -1 });
CommissionTransactionSchema.index({ orgId: 1, purchaseId: 1 });

export default (mongoose.models.CommissionTransaction as Model<ICommissionTransaction>) ||
  mongoose.model<ICommissionTransaction>('CommissionTransaction', CommissionTransactionSchema);
