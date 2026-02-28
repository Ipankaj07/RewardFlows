/**
 * Loyalty API Service
 * Loyalty points balance and history API calls
 */

import { http } from './client';
import type { LoyaltyBalanceResponse, LoyaltyHistoryResponse, PaginationParams } from './types';

export interface LoyaltyHistoryParams extends PaginationParams {
  type?: string;
  startDate?: string;
  endDate?: string;
}

export const loyaltyApi = {
  /**
   * Get loyalty balance for a user (or current user if no ID provided)
   */
  balance: (userId?: string) =>
    http.get<LoyaltyBalanceResponse>('/loyalty/balance', userId ? { userId } : undefined),

  /**
   * Get loyalty transaction history
   */
  history: (params?: LoyaltyHistoryParams) =>
    http.get<LoyaltyHistoryResponse>('/loyalty/history', params),
};
