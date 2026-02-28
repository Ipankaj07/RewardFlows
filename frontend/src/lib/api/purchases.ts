/**
 * Purchases API Service
 * Purchase transaction API calls
 */

import type { CreatePurchasePayload } from '@/types';
import { http } from './client';
import type { PaginationParams, PurchaseResponse, PurchasesListResponse } from './types';

export interface PurchasesListParams extends PaginationParams {
  customerId?: string;
  consultantId?: string;
  startDate?: string;
  endDate?: string;
}

export const purchasesApi = {
  /**
   * List purchases with optional filtering
   */
  list: (params?: PurchasesListParams) =>
    http.get<PurchasesListResponse>('/purchases', params),

  /**
   * Get a single purchase by ID
   */
  getById: (id: string) =>
    http.get<PurchaseResponse>(`/purchases/${id}`),

  /**
   * Create a new purchase
   */
  create: (payload: CreatePurchasePayload) =>
    http.post<PurchaseResponse>('/purchases', payload),
};
