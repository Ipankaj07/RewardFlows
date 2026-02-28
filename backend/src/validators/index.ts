/**
 * Zod Validation Schemas
 * Input validation for all API endpoints
 */

import { z } from 'zod';

// ─── Common Schemas ──────────────────────────────────────────────────────────

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
});

export const dateRangeSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
});

// ─── Auth Schemas ────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits').optional(),
  email: z.string().email('Invalid email format').optional(),
  password: z.string().min(1, 'Password is required'),
}).refine(data => data.mobile || data.email, {
  message: 'Mobile number or email is required',
});

export const registerSchema = z.object({
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  email: z.string().email('Invalid email format').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});

// ─── User Schemas ────────────────────────────────────────────────────────────

export const userRoleSchema = z.enum(['ADMIN', 'CONSULTANT', 'CUSTOMER']);

export const consultantLevelSchema = z.enum(['bronze', 'silver', 'gold', 'platinum']);

export const createUserSchema = z.object({
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  email: z.string().email('Invalid email format').optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: userRoleSchema,
  consultantLevel: consultantLevelSchema.optional(),
  referredBy: objectIdSchema.optional(),
});

export const listUsersQuerySchema = paginationSchema.extend({
  role: userRoleSchema.optional(),
  search: z.string().optional(),
});

// ─── Product Schemas ─────────────────────────────────────────────────────────

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  price: z.coerce.number().positive('Price must be positive'),
  commissionPercentage: z.coerce.number().min(0).max(100).optional(),
  loyaltyPointsOverride: z.coerce.number().int().min(0).optional(),
  category: z.string().optional(),
  description: z.string().optional(),
});

export const listProductsQuerySchema = paginationSchema.extend({
  category: z.string().optional(),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).transform(v => v === 'true').optional(),
});

// ─── Purchase Schemas ────────────────────────────────────────────────────────

export const purchaseItemSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce.number().int().positive('Quantity must be positive'),
  // unitPrice and totalPrice are calculated by the service from product data
  unitPrice: z.coerce.number().positive('Unit price must be positive').optional(),
  totalPrice: z.coerce.number().positive('Total price must be positive').optional(),
});

export const createPurchaseSchema = z.object({
  customerId: objectIdSchema,
  consultantId: objectIdSchema.optional(),
  items: z.array(purchaseItemSchema).min(1, 'At least one item is required'),
  idempotencyKey: z.string().min(1, 'Idempotency key is required'),
});

export const listPurchasesQuerySchema = paginationSchema.merge(dateRangeSchema).extend({
  customerId: objectIdSchema.optional(),
  consultantId: objectIdSchema.optional(),
  status: z.enum(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED']).optional(),
});

// ─── Redemption Schemas ──────────────────────────────────────────────────────

export const redeemCatalogSchema = z.object({
  type: z.literal('catalog'),
  catalogItemId: objectIdSchema,
  shippingAddress: z.object({
    street: z.string(),
    city: z.string(),
    state: z.string(),
    zipCode: z.string(),
    country: z.string(),
  }).optional(),
});

export const redeemCashSchema = z.object({
  type: z.literal('cash'),
  points: z.coerce.number().int().positive('Points must be positive'),
});

export const redeemSchema = z.discriminatedUnion('type', [
  redeemCatalogSchema,
  redeemCashSchema,
]);

// ─── Settings Schemas ────────────────────────────────────────────────────────

export const updateSettingsSchema = z.object({
  baseCommissionPercentage: z.coerce.number().min(0).max(100).optional(),
  consultantLevelMultipliers: z.object({
    bronze: z.coerce.number().positive(),
    silver: z.coerce.number().positive(),
    gold: z.coerce.number().positive(),
    platinum: z.coerce.number().positive(),
  }).optional(),
  pointsPer100: z.coerce.number().int().min(0).optional(),
  cashConversionRate: z.coerce.number().positive().optional(),
  minimumPayoutAmount: z.coerce.number().positive().optional(),
  payoutMethods: z.array(z.enum(['BANK_TRANSFER', 'PAYPAL', 'CHECK', 'CRYPTO'])).optional(),
});

// ─── Type Exports ────────────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type RedeemInput = z.infer<typeof redeemSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
