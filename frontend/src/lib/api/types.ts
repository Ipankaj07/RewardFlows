/**
 * API Response Types
 * Type definitions for all API responses
 */

import type {
    AuthUser,
    CommissionTransaction,
    LoyaltyTransaction,
    Product,
    Purchase,
    RedemptionCatalogItem,
    Settings,
    User,
} from '@/types';

// ─── Auth Responses ──────────────────────────────────────────────────────────

export interface LoginResponse {
  token: string;
  user: AuthUser;
  organization: {
    _id: string;
    name: string;
  };
}

export interface RegisterResponse {
  token: string;
  user: AuthUser;
  organization: {
    _id: string;
    name: string;
  };
}

// ─── User Responses ──────────────────────────────────────────────────────────

export interface UsersListResponse {
  users: User[];
  pagination: PaginationMeta;
}

export interface UserResponse {
  user: User;
}

// ─── Product Responses ───────────────────────────────────────────────────────

export interface ProductsListResponse {
  products: Product[];
  pagination: PaginationMeta;
}

export interface ProductResponse {
  product: Product;
}

export interface ProductImportResponse {
  imported: number;
  failed: number;
  errors?: string[];
}

// ─── Purchase Responses ──────────────────────────────────────────────────────

export interface PurchasesListResponse {
  purchases: Purchase[];
  pagination: PaginationMeta;
}

export interface PurchaseResponse {
  purchase: Purchase;
}

// ─── Commission Responses ────────────────────────────────────────────────────

export interface CommissionBalanceResponse {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  balance: {
    available: number;
    pending: number;
    total: number;
  };
  totalPaidOut?: number;
  transactions?: CommissionTransaction[];
}

export interface CommissionHistoryResponse {
  commissions: CommissionTransaction[];
  pagination: PaginationMeta;
}

// ─── Loyalty Responses ───────────────────────────────────────────────────────

export interface LoyaltyBalanceResponse {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  balance: {
    current: number;
    totalEarned: number;
    totalRedeemed: number;
  };
  transactions?: LoyaltyTransaction[];
}

export interface LoyaltyHistoryResponse {
  transactions: LoyaltyTransaction[];
  pagination: PaginationMeta;
}

// ─── Redemption Responses ────────────────────────────────────────────────────

export interface RedemptionCatalogResponse {
  items: RedemptionCatalogItem[];
}

export interface RedemptionResponse {
  redemption: {
    _id: string;
    pointsDeducted: number;
    cashValue?: number;
    status: string;
  };
}

// ─── Settings Responses ──────────────────────────────────────────────────────

export interface SettingsResponse {
  settings: Settings;
}

// ─── Dashboard Responses ─────────────────────────────────────────────────────

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface RecentPurchaseItem {
  _id: string;
  total: number;
  createdAt: string;
  customerName: string;
  productCount: number;
}

export interface DashboardStats {
  totalRevenue: number;
  totalCommissions: number;
  totalLoyaltyPoints: number;
  purchaseCount: number;
  productCount: number;
  userCount: number;
  customerCount: number;
  consultantCount: number;
  adminCount: number;
  weeklySales: ChartDataPoint[];
  monthlyRevenue: ChartDataPoint[];
  userDistribution: ChartDataPoint[];
  // Trend percentages
  revenueTrend: number;
  commissionTrend: number;
  loyaltyTrend: number;
  purchaseTrend: number;
  // Platform totals (all-time)
  totalPlatformCommission: number;
  totalPlatformLoyalty: number;
  // Recent purchases
  recentPurchases: RecentPurchaseItem[];
  // Goals
  recentPurchaseTotal: number;
  salesTarget: number;
  customerTarget: number;
  productTarget: number;
}

export interface DashboardStatsResponse {
  stats: DashboardStats;
}

// ─── Common Types ────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}
