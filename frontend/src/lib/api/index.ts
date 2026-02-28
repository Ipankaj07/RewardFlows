/**
 * API Module
 * Centralized exports for all API services
 */

import { http } from './client';
import type { DashboardStatsResponse } from './types';

// Client & Utilities
export { ApiError, apiClient, http, request } from './client';

// API Services
export { authApi } from './auth';
export { commissionApi } from './commission';
export { loyaltyApi } from './loyalty';
export { productsApi } from './products';
export { purchasesApi } from './purchases';
export { redemptionApi } from './redemption';
export { settingsApi } from './settings';
export { usersApi } from './users';

// Dashboard API (inline definition)
export const dashboardApi = {
  getStats: () => http.get<DashboardStatsResponse>('/dashboard/stats'),
};

// Types
export type * from './types';

