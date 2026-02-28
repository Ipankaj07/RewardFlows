import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IProduct extends Document {
  orgId: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  description?: string;
  price: number;
  commissionPercentage?: number; // Product-specific commission
  loyaltyPointsOverride?: number; // Custom points for this product
  category?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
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
    sku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    commissionPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
    loyaltyPointsOverride: {
      type: Number,
      min: 0,
    },
    category: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
ProductSchema.index({ orgId: 1, sku: 1 }, { unique: true });
ProductSchema.index({ orgId: 1, isActive: 1 });
ProductSchema.index({ orgId: 1, category: 1 });
ProductSchema.index({ orgId: 1, name: 'text' }); // Text search

export default (mongoose.models.Product as Model<IProduct>) ||
  mongoose.model<IProduct>('Product', ProductSchema);
