/**
 * Redemption API Service
 * Points redemption API calls
 */

import { http } from './client';
import type {
    PaginationParams,
    RedemptionCatalogResponse,
    RedemptionHistoryResponse,
    RedemptionResponse,
} from './types';

export interface RedeemPayload {
  type: 'catalog' | 'cash';
  catalogItemId?: string;
  shippingAddress?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  points?: number;
  /** ADMIN only: redeem on behalf of this user */
  targetUserId?: string;
}

export interface RedemptionHistoryParams extends PaginationParams {
  userId?: string;
  status?: string;
}

export const redemptionApi = {
  /**
   * Get redemption catalog items
   */
  catalog: () =>
    http.get<RedemptionCatalogResponse>('/redemption/catalog'),

  /**
   * Redeem points for catalog item or cash.
   * Admins can supply targetUserId to redeem on behalf of another user.
   */
  redeem: (payload: RedeemPayload) =>
    http.post<RedemptionResponse>('/redemption/redeem', payload),

  /**
   * Get redemption history (paginated).
   * Admins get all redemptions; others get their own.
   */
  history: (params?: RedemptionHistoryParams) =>
    http.get<RedemptionHistoryResponse>('/redemption/history', params),
};
