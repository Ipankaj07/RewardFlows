import mongoose, { Document, Model, Schema } from 'mongoose';

export enum UserRole {
  ADMIN = 'ADMIN',
  CONSULTANT = 'CONSULTANT',
  CUSTOMER = 'CUSTOMER',
}

export interface IUser extends Document {
  orgId: mongoose.Types.ObjectId;
  mobile: string;
  email?: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  
  // Consultant-specific fields
  consultantLevel?: 'bronze' | 'silver' | 'gold' | 'platinum';
  commissionOverride?: number; // Custom commission percentage for this consultant
  
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    orgId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: false,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // Never return password in queries by default
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    consultantLevel: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
    },
    commissionOverride: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for multi-tenant queries
UserSchema.index({ orgId: 1, mobile: 1 }, { unique: true });
UserSchema.index({ orgId: 1, email: 1 }, { sparse: true });
UserSchema.index({ orgId: 1, role: 1 });
UserSchema.index({ orgId: 1, isActive: 1 });
UserSchema.index({ orgId: 1, consultantLevel: 1 });

// Virtual for full name
UserSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included in JSON
UserSchema.set('toJSON', { virtuals: true });
UserSchema.set('toObject', { virtuals: true });

export default (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>('User', UserSchema);
