/**
 * Commission API Service
 * Commission balance and history API calls
 */

import { http } from './client';
import type { CommissionBalanceResponse, CommissionHistoryResponse, PaginationParams } from './types';

export interface CommissionHistoryParams extends PaginationParams {
  type?: string;
  startDate?: string;
  endDate?: string;
}

export const commissionApi = {
  /**
   * Get commission balance for a user (or current user if no ID provided)
   */
  balance: (userId?: string) =>
    http.get<CommissionBalanceResponse>('/commission/balance', userId ? { userId } : undefined),

  /**
   * Get commission transaction history
   */
  history: (params?: CommissionHistoryParams) =>
    http.get<CommissionHistoryResponse>('/commission/history', params),
};
