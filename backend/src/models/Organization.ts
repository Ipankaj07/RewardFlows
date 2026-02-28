import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IOrganization extends Document {
  name: string;
  domain: string;
  logo?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    domain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      type: String,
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

// Indexes
OrganizationSchema.index({ domain: 1 }, { unique: true });
OrganizationSchema.index({ isActive: 1 });

export default (mongoose.models.Organization as Model<IOrganization>) ||
  mongoose.model<IOrganization>('Organization', OrganizationSchema);
