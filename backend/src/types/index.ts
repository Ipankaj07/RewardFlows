/**
 * TypeScript Type Definitions
 * Centralized types for the application
 */

import { Request } from 'express';

// ─── JWT Types ───────────────────────────────────────────────────────────────

export interface JWTPayload {
  userId: string;
  orgId: string;
  role: UserRole;
  email: string;
  iat?: number;
  exp?: number;
}

// ─── User Types ──────────────────────────────────────────────────────────────

export type UserRole = 'ADMIN' | 'CONSULTANT' | 'CUSTOMER';

export type ConsultantLevel = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

// ─── API Response Types ──────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

// ─── Purchase Types ──────────────────────────────────────────────────────────

export interface PurchaseItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type PurchaseStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED' | 'REFUNDED';

// ─── Commission Types ────────────────────────────────────────────────────────

export type CommissionStatus = 'PENDING' | 'APPROVED' | 'PAID' | 'CANCELLED';

// ─── Payout Types ────────────────────────────────────────────────────────────

export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type PayoutMethod = 'BANK_TRANSFER' | 'PAYPAL' | 'CHECK' | 'CRYPTO';

// ─── Redemption Types ────────────────────────────────────────────────────────

export type RedemptionType = 'CATALOG' | 'CASH';

export type RedemptionStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

// ─── Settings Types ──────────────────────────────────────────────────────────

export interface ConsultantLevelMultipliers {
  bronze: number;
  silver: number;
  gold: number;
  platinum: number;
}

// ─── Query Filters ───────────────────────────────────────────────────────────

export interface TenantFilter {
  orgId: string;
}

export interface DateRangeFilter {
  startDate?: Date;
  endDate?: Date;
}

// ─── DTO Types ───────────────────────────────────────────────────────────────

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RegisterDTO {
  organizationName: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  consultantLevel?: ConsultantLevel;
  referredBy?: string;
}

export interface CreateProductDTO {
  name: string;
  sku: string;
  price: number;
  commissionPercentage?: number;
  loyaltyPointsOverride?: number;
  category?: string;
  description?: string;
}

export interface CreatePurchaseDTO {
  customerId: string;
  consultantId?: string;
  items: PurchaseItem[];
  idempotencyKey: string;
}
