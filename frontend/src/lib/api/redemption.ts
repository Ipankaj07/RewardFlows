/**
 * Redemption API Service
 * Points redemption API calls
 */

import type { RedeemPayload } from '@/types';
import { http } from './client';
import type { RedemptionCatalogResponse, RedemptionResponse } from './types';

export const redemptionApi = {
  /**
   * Get redemption catalog items
   */
  catalog: () =>
    http.get<RedemptionCatalogResponse>('/redemption/catalog'),

  /**
   * Redeem points for catalog item or cash
   */
  redeem: (payload: RedeemPayload) =>
    http.post<RedemptionResponse>('/redemption/redeem', payload),

  /**
   * Get redemption history
   */
  history: () =>
    http.get<{ redemptions: unknown[] }>('/redemption/history'),
};
