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

export interface CommissionWithdrawPayload {
  amount: number;
  method: string;
  notes?: string;
  consultantId?: string; // admin only
}

export interface CommissionWithdrawResponse {
  payoutRequest: {
    _id: string;
    amount: number;
    method: string;
    status: string;
    balanceAfter: number;
  };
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

  /**
   * Submit a withdrawal request
   * - Consultant: withdraws own balance (no consultantId needed)
   * - Admin: withdraws on behalf of a consultant (consultantId required)
   */
  withdraw: (payload: CommissionWithdrawPayload) =>
    http.post<CommissionWithdrawResponse>('/commission/withdraw', payload),
};
