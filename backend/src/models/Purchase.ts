import mongoose, { Document, Model, Schema } from 'mongoose';

export enum PurchaseStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export interface IPurchaseItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface IPurchase extends Document {
  orgId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  consultantId: mongoose.Types.ObjectId;
  
  items: IPurchaseItem[];
  
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  
  commissionAmount: number;
  loyaltyPointsEarned: number;
  
  status: PurchaseStatus;
  invoiceNumber: string;
  notes?: string;
  
  // Idempotency key to prevent duplicate submissions
  idempotencyKey?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseItemSchema = new Schema<IPurchaseItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const PurchaseSchema = new Schema<IPurchase>(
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
    consultantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [PurchaseItemSchema],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    commissionAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    loyaltyPointsEarned: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(PurchaseStatus),
      default: PurchaseStatus.COMPLETED,
    },
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    notes: {
      type: String,
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true, // Allow null values
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
PurchaseSchema.index({ orgId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, customerId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, consultantId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, status: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, invoiceNumber: 1 }, { unique: true });
PurchaseSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });

export default (mongoose.models.Purchase as Model<IPurchase>) ||
  mongoose.model<IPurchase>('Purchase', PurchaseSchema);
