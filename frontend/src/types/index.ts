// ─── API Response ────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Enums ───────────────────────────────────────────
export enum UserRole {
  ADMIN = "ADMIN",
  CONSULTANT = "CONSULTANT",
  CUSTOMER = "CUSTOMER",
}

export enum ConsultantLevel {
  BRONZE = "bronze",
  SILVER = "silver",
  GOLD = "gold",
  PLATINUM = "platinum",
}

export enum CommissionType {
  EARNED = "EARNED",
  ADJUSTED = "ADJUSTED",
  PAID_OUT = "PAID_OUT",
  REFUNDED = "REFUNDED",
}

export enum LoyaltyType {
  EARNED = "EARNED",
  REDEEMED = "REDEEMED",
  ADJUSTED = "ADJUSTED",
  EXPIRED = "EXPIRED",
  REFUNDED = "REFUNDED",
}

export enum CatalogItemType {
  CASH = "CASH",
  PRODUCT = "PRODUCT",
  VOUCHER = "VOUCHER",
}

export enum PayoutMethod {
  BANK_TRANSFER = "BANK_TRANSFER",
  CHECK = "CHECK",
  PAYPAL = "PAYPAL",
  CASH = "CASH",
}

export enum PayoutStatus {
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
  REJECTED = "REJECTED",
}

// ─── Models ──────────────────────────────────────────
export interface Organization {
  _id: string;
  name: string;
  slug: string;
  settings?: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  _id: string;
  orgId: string;
  mobile: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  consultantLevel?: ConsultantLevel;
  referredBy?: string | User;
  isActive: boolean;
  commissionBalance: number;
  loyaltyPoints: number;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  orgId: string;
  name: string;
  sku: string;
  price: number;
  commissionPercentage?: number;
  loyaltyPointsOverride?: number;
  category?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseItem {
  productId: string | Product;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Purchase {
  _id: string;
  orgId: string;
  customerId: string | User;
  consultantId?: string | User;
  invoiceNumber: string;
  items: PurchaseItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  commissionAmount: number;
  loyaltyPointsEarned: number;
  idempotencyKey: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommissionTransaction {
  _id: string;
  orgId: string;
  /** Populated consultant user object when fetched with populate() */
  consultantId?: string | User;
  purchaseId?: string;
  type: CommissionType;
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export interface LoyaltyTransaction {
  _id: string;
  orgId: string;
  /** Populated customer user object when fetched with populate() */
  customerId?: string | User;
  purchaseId?: string;
  type: LoyaltyType;
  points: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

export interface RedemptionCatalogItem {
  _id: string;
  orgId: string;
  name: string;
  description?: string;
  type: CatalogItemType;
  /** Backend field name is pointsRequired */
  pointsRequired: number;
  cashValue?: number;
  imageUrl?: string;
  stock?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RedemptionTransaction {
  _id: string;
  orgId: string;
  userId: string | User;
  catalogItemId?: string | RedemptionCatalogItem;
  pointsSpent: number;
  cashValue?: number;
  status: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PayoutRequest {
  _id: string;
  orgId: string;
  userId: string | User;
  amount: number;
  method: PayoutMethod;
  status: PayoutStatus;
  paymentDetails?: Record<string, string>;
  processedAt?: string;
  processedBy?: string | User;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  _id: string;
  orgId: string;
  // Organization Details
  organizationName: string;
  organizationAddress: string;
  organizationCity: string;
  organizationState: string;
  organizationZip: string;
  organizationCountry: string;
  organizationPhone: string;
  organizationEmail: string;
  organizationGST: string;
  organizationLogo: string;
  // Other settings
  currency: 'USD' | 'INR' | 'GBP' | 'EUR';
  baseCommissionPercentage: number;
  consultantLevelMultipliers: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  pointsPer100: number;
  cashConversionRate: number;
  minimumPayoutAmount: number;
  payoutMethods: PayoutMethod[];
  createdAt: string;
  updatedAt: string;
}

// ─── Auth ────────────────────────────────────────────
export interface AuthUser {
  _id: string;
  mobile: string;
  email?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  orgId: string;
  consultantLevel?: ConsultantLevel;
}

export interface LoginPayload {
  mobile?: string;
  email?: string;
  password: string;
}

export interface RegisterPayload {
  organizationName: string;
  mobile: string;
  email?: string;
  password: string;
  firstName: string;
  lastName: string;
}

// ─── Balance ─────────────────────────────────────────
export interface CommissionBalance {
  userId: string;
  balance: number;
  totalEarned: number;
  totalPaidOut: number;
  transactions: CommissionTransaction[];
}

export interface LoyaltyBalance {
  userId: string;
  balance: number;
  totalEarned: number;
  totalRedeemed: number;
  transactions: LoyaltyTransaction[];
}

// ─── Forms ───────────────────────────────────────────
export interface CreateProductPayload {
  name: string;
  sku: string;
  price: number;
  commissionPercentage?: number;
  loyaltyPointsOverride?: number;
  category?: string;
  description?: string;
}

export interface CreatePurchasePayload {
  customerId: string;
  consultantId?: string;
  items: {
    productId: string;
    quantity: number;
  }[];
  idempotencyKey: string;
}

export interface CreateUserPayload {
  mobile: string;
  email?: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  consultantLevel?: ConsultantLevel;
  referredBy?: string;
}

export interface RedeemPayload {
  catalogItemId?: string;
  points?: number;
  type: "catalog" | "cash";
}

export interface UpdateSettingsPayload {
  // Organization Details
  organizationName?: string;
  organizationAddress?: string;
  organizationCity?: string;
  organizationState?: string;
  organizationZip?: string;
  organizationCountry?: string;
  organizationPhone?: string;
  organizationEmail?: string;
  organizationGST?: string;
  organizationLogo?: string;
  // Other settings
  currency?: 'USD' | 'INR' | 'GBP' | 'EUR';
  baseCommissionPercentage?: number;
  consultantLevelMultipliers?: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  pointsPer100?: number;
  cashConversionRate?: number;
  minimumPayoutAmount?: number;
  payoutMethods?: PayoutMethod[];
}
