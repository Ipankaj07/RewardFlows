import mongoose, { Document, Model, Schema } from 'mongoose';

export enum PayoutStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
}

export enum PayoutMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  CHECK = 'CHECK',
  PAYPAL = 'PAYPAL',
  CASH = 'CASH',
}

export interface IPayoutRequest extends Document {
  orgId: mongoose.Types.ObjectId;
  consultantId: mongoose.Types.ObjectId;
  
  amount: number;
  method: PayoutMethod;
  status: PayoutStatus;
  
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    routingNumber: string;
    bankName: string;
  };
  
  paypalEmail?: string;
  checkAddress?: string;
  
  requestedDate: Date;
  processedDate?: Date;
  completedDate?: Date;
  
  notes?: string;
  adminNotes?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

const PayoutRequestSchema = new Schema<IPayoutRequest>(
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
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    method: {
      type: String,
      enum: Object.values(PayoutMethod),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(PayoutStatus),
      default: PayoutStatus.PENDING,
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      routingNumber: String,
      bankName: String,
    },
    paypalEmail: {
      type: String,
    },
    checkAddress: {
      type: String,
    },
    requestedDate: {
      type: Date,
      default: Date.now,
    },
    processedDate: {
      type: Date,
    },
    completedDate: {
      type: Date,
    },
    notes: {
      type: String,
    },
    adminNotes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
PayoutRequestSchema.index({ orgId: 1, consultantId: 1, createdAt: -1 });
PayoutRequestSchema.index({ orgId: 1, status: 1, createdAt: -1 });

export default (mongoose.models.PayoutRequest as Model<IPayoutRequest>) ||
  mongoose.model<IPayoutRequest>('PayoutRequest', PayoutRequestSchema);
