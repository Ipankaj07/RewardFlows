/**
 * Application Constants
 * Centralized constants used throughout the application
 */

// ─── App Configuration ───────────────────────────────────────────────────────

export const APP_NAME = 'RewardFlow';
export const APP_DESCRIPTION = 'Commission & Loyalty Management System';

// ─── API Configuration ───────────────────────────────────────────────────────

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
export const API_TIMEOUT = 30000;

// ─── Pagination ──────────────────────────────────────────────────────────────

export const DEFAULT_PAGE_SIZE = 50;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

// ─── User Roles ──────────────────────────────────────────────────────────────

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrator',
  CONSULTANT: 'Consultant',
  CUSTOMER: 'Customer',
};

export const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'purple',
  CONSULTANT: 'blue',
  CUSTOMER: 'green',
};

// ─── Consultant Levels ───────────────────────────────────────────────────────

export const LEVEL_LABELS: Record<string, string> = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
};

export const LEVEL_COLORS: Record<string, string> = {
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD700',
  platinum: '#E5E4E2',
};

// ─── Transaction Types ───────────────────────────────────────────────────────

export const COMMISSION_TYPE_LABELS: Record<string, string> = {
  EARNED: 'Earned',
  ADJUSTED: 'Adjusted',
  PAID_OUT: 'Paid Out',
  REFUNDED: 'Refunded',
};

export const LOYALTY_TYPE_LABELS: Record<string, string> = {
  EARNED: 'Earned',
  REDEEMED: 'Redeemed',
  ADJUSTED: 'Adjusted',
  EXPIRED: 'Expired',
  REFUNDED: 'Refunded',
};

// ─── Payout Methods ──────────────────────────────────────────────────────────

export const PAYOUT_METHOD_LABELS: Record<string, string> = {
  BANK_TRANSFER: 'Bank Transfer',
  CHECK: 'Check',
  PAYPAL: 'PayPal',
  CASH: 'Cash',
};

export const PAYOUT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
};

export const PAYOUT_STATUS_COLORS: Record<string, string> = {
  PENDING: 'yellow',
  PROCESSING: 'blue',
  COMPLETED: 'green',
  REJECTED: 'red',
};

// ─── Routes ──────────────────────────────────────────────────────────────────

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PRODUCTS: '/dashboard/products',
  PURCHASES: '/dashboard/purchases',
  USERS: '/dashboard/users',
  COMMISSION: '/dashboard/commission',
  LOYALTY: '/dashboard/loyalty',
  REDEMPTION: '/dashboard/redemption',
  SETTINGS: '/dashboard/settings',
} as const;

// ─── Local Storage Keys ──────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  USER: 'rf_user',
  TOKEN: 'rf_token',
  THEME: 'rf_theme',
  SIDEBAR_COLLAPSED: 'rf_sidebar_collapsed',
} as const;
