"use strict";
/**
 * Zod Validation Schemas
 * Input validation for all API endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSettingsSchema = exports.redeemSchema = exports.redeemCashSchema = exports.redeemCatalogSchema = exports.listPurchasesQuerySchema = exports.createPurchaseSchema = exports.purchaseItemSchema = exports.listProductsQuerySchema = exports.createProductSchema = exports.listUsersQuerySchema = exports.createUserSchema = exports.consultantLevelSchema = exports.userRoleSchema = exports.registerSchema = exports.loginSchema = exports.dateRangeSchema = exports.paginationSchema = exports.objectIdSchema = void 0;
const zod_1 = require("zod");
// ─── Common Schemas ──────────────────────────────────────────────────────────
exports.objectIdSchema = zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId format');
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(50),
});
exports.dateRangeSchema = zod_1.z.object({
    startDate: zod_1.z.coerce.date().optional(),
    endDate: zod_1.z.coerce.date().optional(),
});
// ─── Auth Schemas ────────────────────────────────────────────────────────────
exports.loginSchema = zod_1.z.object({
    mobile: zod_1.z.string().min(10, 'Mobile number must be at least 10 digits').optional(),
    email: zod_1.z.string().email('Invalid email format').optional(),
    password: zod_1.z.string().min(1, 'Password is required'),
}).refine(data => data.mobile || data.email, {
    message: 'Mobile number or email is required',
});
exports.registerSchema = zod_1.z.object({
    organizationName: zod_1.z.string().min(2, 'Organization name must be at least 2 characters'),
    mobile: zod_1.z.string().min(10, 'Mobile number must be at least 10 digits'),
    email: zod_1.z.string().email('Invalid email format').optional(),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    firstName: zod_1.z.string().min(1, 'First name is required'),
    lastName: zod_1.z.string().min(1, 'Last name is required'),
});
// ─── User Schemas ────────────────────────────────────────────────────────────
exports.userRoleSchema = zod_1.z.enum(['ADMIN', 'CONSULTANT', 'CUSTOMER']);
exports.consultantLevelSchema = zod_1.z.enum(['bronze', 'silver', 'gold', 'platinum']);
exports.createUserSchema = zod_1.z.object({
    mobile: zod_1.z.string().min(10, 'Mobile number must be at least 10 digits'),
    email: zod_1.z.string().email('Invalid email format').optional(),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    firstName: zod_1.z.string().min(1, 'First name is required'),
    lastName: zod_1.z.string().min(1, 'Last name is required'),
    role: exports.userRoleSchema,
    consultantLevel: exports.consultantLevelSchema.optional(),
    referredBy: exports.objectIdSchema.optional(),
});
exports.listUsersQuerySchema = exports.paginationSchema.extend({
    role: exports.userRoleSchema.optional(),
    search: zod_1.z.string().optional(),
});
// ─── Product Schemas ─────────────────────────────────────────────────────────
exports.createProductSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Product name is required'),
    sku: zod_1.z.string().min(1, 'SKU is required'),
    price: zod_1.z.coerce.number().positive('Price must be positive'),
    commissionPercentage: zod_1.z.coerce.number().min(0).max(100).optional(),
    loyaltyPointsOverride: zod_1.z.coerce.number().int().min(0).optional(),
    category: zod_1.z.string().optional(),
    description: zod_1.z.string().optional(),
});
exports.listProductsQuerySchema = exports.paginationSchema.extend({
    category: zod_1.z.string().optional(),
    search: zod_1.z.string().optional(),
    isActive: zod_1.z.enum(['true', 'false']).transform(v => v === 'true').optional(),
});
// ─── Purchase Schemas ────────────────────────────────────────────────────────
exports.purchaseItemSchema = zod_1.z.object({
    productId: exports.objectIdSchema,
    quantity: zod_1.z.coerce.number().int().positive('Quantity must be positive'),
    // unitPrice and totalPrice are calculated by the service from product data
    unitPrice: zod_1.z.coerce.number().positive('Unit price must be positive').optional(),
    totalPrice: zod_1.z.coerce.number().positive('Total price must be positive').optional(),
});
exports.createPurchaseSchema = zod_1.z.object({
    customerId: exports.objectIdSchema,
    consultantId: exports.objectIdSchema.optional(),
    items: zod_1.z.array(exports.purchaseItemSchema).min(1, 'At least one item is required'),
    idempotencyKey: zod_1.z.string().min(1, 'Idempotency key is required'),
});
exports.listPurchasesQuerySchema = exports.paginationSchema.merge(exports.dateRangeSchema).extend({
    customerId: exports.objectIdSchema.optional(),
    consultantId: exports.objectIdSchema.optional(),
    status: zod_1.z.enum(['PENDING', 'COMPLETED', 'CANCELLED', 'REFUNDED']).optional(),
});
// ─── Redemption Schemas ──────────────────────────────────────────────────────
exports.redeemCatalogSchema = zod_1.z.object({
    type: zod_1.z.literal('catalog'),
    catalogItemId: exports.objectIdSchema,
    shippingAddress: zod_1.z.object({
        street: zod_1.z.string(),
        city: zod_1.z.string(),
        state: zod_1.z.string(),
        zipCode: zod_1.z.string(),
        country: zod_1.z.string(),
    }).optional(),
});
exports.redeemCashSchema = zod_1.z.object({
    type: zod_1.z.literal('cash'),
    points: zod_1.z.coerce.number().int().positive('Points must be positive'),
});
exports.redeemSchema = zod_1.z.discriminatedUnion('type', [
    exports.redeemCatalogSchema,
    exports.redeemCashSchema,
]);
// ─── Settings Schemas ────────────────────────────────────────────────────────
exports.updateSettingsSchema = zod_1.z.object({
    baseCommissionPercentage: zod_1.z.coerce.number().min(0).max(100).optional(),
    consultantLevelMultipliers: zod_1.z.object({
        bronze: zod_1.z.coerce.number().positive(),
        silver: zod_1.z.coerce.number().positive(),
        gold: zod_1.z.coerce.number().positive(),
        platinum: zod_1.z.coerce.number().positive(),
    }).optional(),
    pointsPer100: zod_1.z.coerce.number().int().min(0).optional(),
    cashConversionRate: zod_1.z.coerce.number().positive().optional(),
    minimumPayoutAmount: zod_1.z.coerce.number().positive().optional(),
    payoutMethods: zod_1.z.array(zod_1.z.enum(['BANK_TRANSFER', 'PAYPAL', 'CHECK', 'CRYPTO'])).optional(),
});
//# sourceMappingURL=index.js.map