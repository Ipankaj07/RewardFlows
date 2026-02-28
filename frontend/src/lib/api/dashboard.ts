/**
 * Dashboard API Service
 * Dashboard statistics API calls
 */

import { http } from './client';
import type { DashboardStatsResponse } from './types';

export const dashboardApi = {
  /**
   * Get dashboard statistics
   */
  getStats: () =>
    http.get<DashboardStatsResponse>('/dashboard/stats'),
};
