/**
 * Zod Validation Schemas
 * Input validation for all API endpoints
 */
import { z } from 'zod';
export declare const objectIdSchema: z.ZodString;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
}, {
    limit?: number | undefined;
    page?: number | undefined;
}>;
export declare const dateRangeSchema: z.ZodObject<{
    startDate: z.ZodOptional<z.ZodDate>;
    endDate: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    startDate?: Date | undefined;
    endDate?: Date | undefined;
}, {
    startDate?: Date | undefined;
    endDate?: Date | undefined;
}>;
export declare const loginSchema: z.ZodEffects<z.ZodObject<{
    mobile: z.ZodOptional<z.ZodString>;
    email: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    email?: string | undefined;
    mobile?: string | undefined;
}, {
    password: string;
    email?: string | undefined;
    mobile?: string | undefined;
}>, {
    password: string;
    email?: string | undefined;
    mobile?: string | undefined;
}, {
    password: string;
    email?: string | undefined;
    mobile?: string | undefined;
}>;
export declare const registerSchema: z.ZodObject<{
    organizationName: z.ZodString;
    mobile: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    mobile: string;
    password: string;
    firstName: string;
    lastName: string;
    organizationName: string;
    email?: string | undefined;
}, {
    mobile: string;
    password: string;
    firstName: string;
    lastName: string;
    organizationName: string;
    email?: string | undefined;
}>;
export declare const userRoleSchema: z.ZodEnum<["ADMIN", "CONSULTANT", "CUSTOMER"]>;
export declare const consultantLevelSchema: z.ZodEnum<["bronze", "silver", "gold", "platinum"]>;
export declare const createUserSchema: z.ZodObject<{
    mobile: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    password: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    role: z.ZodEnum<["ADMIN", "CONSULTANT", "CUSTOMER"]>;
    consultantLevel: z.ZodOptional<z.ZodEnum<["bronze", "silver", "gold", "platinum"]>>;
    referredBy: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    role: "ADMIN" | "CONSULTANT" | "CUSTOMER";
    mobile: string;
    password: string;
    firstName: string;
    lastName: string;
    email?: string | undefined;
    consultantLevel?: "bronze" | "silver" | "gold" | "platinum" | undefined;
    referredBy?: string | undefined;
}, {
    role: "ADMIN" | "CONSULTANT" | "CUSTOMER";
    mobile: string;
    password: string;
    firstName: string;
    lastName: string;
    email?: string | undefined;
    consultantLevel?: "bronze" | "silver" | "gold" | "platinum" | undefined;
    referredBy?: string | undefined;
}>;
export declare const listUsersQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
} & {
    role: z.ZodOptional<z.ZodEnum<["ADMIN", "CONSULTANT", "CUSTOMER"]>>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    role?: "ADMIN" | "CONSULTANT" | "CUSTOMER" | undefined;
    search?: string | undefined;
}, {
    role?: "ADMIN" | "CONSULTANT" | "CUSTOMER" | undefined;
    search?: string | undefined;
    limit?: number | undefined;
    page?: number | undefined;
}>;
export declare const createProductSchema: z.ZodObject<{
    name: z.ZodString;
    sku: z.ZodString;
    price: z.ZodNumber;
    commissionPercentage: z.ZodOptional<z.ZodNumber>;
    loyaltyPointsOverride: z.ZodOptional<z.ZodNumber>;
    category: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    sku: string;
    price: number;
    description?: string | undefined;
    commissionPercentage?: number | undefined;
    loyaltyPointsOverride?: number | undefined;
    category?: string | undefined;
}, {
    name: string;
    sku: string;
    price: number;
    description?: string | undefined;
    commissionPercentage?: number | undefined;
    loyaltyPointsOverride?: number | undefined;
    category?: string | undefined;
}>;
export declare const listProductsQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
} & {
    category: z.ZodOptional<z.ZodString>;
    search: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    isActive?: boolean | undefined;
    search?: string | undefined;
    category?: string | undefined;
}, {
    isActive?: "true" | "false" | undefined;
    search?: string | undefined;
    limit?: number | undefined;
    page?: number | undefined;
    category?: string | undefined;
}>;
export declare const purchaseItemSchema: z.ZodObject<{
    productId: z.ZodString;
    quantity: z.ZodNumber;
    unitPrice: z.ZodOptional<z.ZodNumber>;
    totalPrice: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    productId: string;
    quantity: number;
    unitPrice?: number | undefined;
    totalPrice?: number | undefined;
}, {
    productId: string;
    quantity: number;
    unitPrice?: number | undefined;
    totalPrice?: number | undefined;
}>;
export declare const createPurchaseSchema: z.ZodObject<{
    customerId: z.ZodString;
    consultantId: z.ZodOptional<z.ZodString>;
    items: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        quantity: z.ZodNumber;
        unitPrice: z.ZodOptional<z.ZodNumber>;
        totalPrice: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        productId: string;
        quantity: number;
        unitPrice?: number | undefined;
        totalPrice?: number | undefined;
    }, {
        productId: string;
        quantity: number;
        unitPrice?: number | undefined;
        totalPrice?: number | undefined;
    }>, "many">;
    idempotencyKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    customerId: string;
    items: {
        productId: string;
        quantity: number;
        unitPrice?: number | undefined;
        totalPrice?: number | undefined;
    }[];
    idempotencyKey: string;
    consultantId?: string | undefined;
}, {
    customerId: string;
    items: {
        productId: string;
        quantity: number;
        unitPrice?: number | undefined;
        totalPrice?: number | undefined;
    }[];
    idempotencyKey: string;
    consultantId?: string | undefined;
}>;
export declare const listPurchasesQuerySchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
} & {
    startDate: z.ZodOptional<z.ZodDate>;
    endDate: z.ZodOptional<z.ZodDate>;
} & {
    customerId: z.ZodOptional<z.ZodString>;
    consultantId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["PENDING", "COMPLETED", "CANCELLED", "REFUNDED"]>>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    page: number;
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | "REFUNDED" | undefined;
    startDate?: Date | undefined;
    endDate?: Date | undefined;
    customerId?: string | undefined;
    consultantId?: string | undefined;
}, {
    limit?: number | undefined;
    page?: number | undefined;
    status?: "PENDING" | "COMPLETED" | "CANCELLED" | "REFUNDED" | undefined;
    startDate?: Date | undefined;
    endDate?: Date | undefined;
    customerId?: string | undefined;
    consultantId?: string | undefined;
}>;
export declare const redeemCatalogSchema: z.ZodObject<{
    type: z.ZodLiteral<"catalog">;
    catalogItemId: z.ZodString;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        street: z.ZodString;
        city: z.ZodString;
        state: z.ZodString;
        zipCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }, {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    type: "catalog";
    catalogItemId: string;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    } | undefined;
}, {
    type: "catalog";
    catalogItemId: string;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    } | undefined;
}>;
export declare const redeemCashSchema: z.ZodObject<{
    type: z.ZodLiteral<"cash">;
    points: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "cash";
    points: number;
}, {
    type: "cash";
    points: number;
}>;
export declare const redeemSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    type: z.ZodLiteral<"catalog">;
    catalogItemId: z.ZodString;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        street: z.ZodString;
        city: z.ZodString;
        state: z.ZodString;
        zipCode: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }, {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    type: "catalog";
    catalogItemId: string;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    } | undefined;
}, {
    type: "catalog";
    catalogItemId: string;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    } | undefined;
}>, z.ZodObject<{
    type: z.ZodLiteral<"cash">;
    points: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    type: "cash";
    points: number;
}, {
    type: "cash";
    points: number;
}>]>;
export declare const updateSettingsSchema: z.ZodObject<{
    baseCommissionPercentage: z.ZodOptional<z.ZodNumber>;
    consultantLevelMultipliers: z.ZodOptional<z.ZodObject<{
        bronze: z.ZodNumber;
        silver: z.ZodNumber;
        gold: z.ZodNumber;
        platinum: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        bronze: number;
        silver: number;
        gold: number;
        platinum: number;
    }, {
        bronze: number;
        silver: number;
        gold: number;
        platinum: number;
    }>>;
    pointsPer100: z.ZodOptional<z.ZodNumber>;
    cashConversionRate: z.ZodOptional<z.ZodNumber>;
    minimumPayoutAmount: z.ZodOptional<z.ZodNumber>;
    payoutMethods: z.ZodOptional<z.ZodArray<z.ZodEnum<["BANK_TRANSFER", "PAYPAL", "CHECK", "CRYPTO"]>, "many">>;
}, "strip", z.ZodTypeAny, {
    baseCommissionPercentage?: number | undefined;
    consultantLevelMultipliers?: {
        bronze: number;
        silver: number;
        gold: number;
        platinum: number;
    } | undefined;
    pointsPer100?: number | undefined;
    cashConversionRate?: number | undefined;
    minimumPayoutAmount?: number | undefined;
    payoutMethods?: ("BANK_TRANSFER" | "PAYPAL" | "CHECK" | "CRYPTO")[] | undefined;
}, {
    baseCommissionPercentage?: number | undefined;
    consultantLevelMultipliers?: {
        bronze: number;
        silver: number;
        gold: number;
        platinum: number;
    } | undefined;
    pointsPer100?: number | undefined;
    cashConversionRate?: number | undefined;
    minimumPayoutAmount?: number | undefined;
    payoutMethods?: ("BANK_TRANSFER" | "PAYPAL" | "CHECK" | "CRYPTO")[] | undefined;
}>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type RedeemInput = z.infer<typeof redeemSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
//# sourceMappingURL=index.d.ts.map