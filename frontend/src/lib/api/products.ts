/**
 * Products API Service
 * Product management API calls
 */

import type { CreateProductPayload } from '@/types';
import { http } from './client';
import type {
    PaginationParams,
    ProductImportResponse,
    ProductResponse,
    ProductsListResponse,
} from './types';

export interface ProductsListParams extends PaginationParams {
  category?: string;
  search?: string;
  isActive?: boolean;
}

export const productsApi = {
  /**
   * List products with optional filtering
   */
  list: (params?: ProductsListParams) =>
    http.get<ProductsListResponse>('/products', params),

  /**
   * Get a single product by ID
   */
  getById: (id: string) =>
    http.get<ProductResponse>(`/products/${id}`),

  /**
   * Create a new product
   */
  create: (payload: CreateProductPayload) =>
    http.post<ProductResponse>('/products', payload),

  /**
   * Update an existing product
   */
  update: (id: string, payload: Partial<CreateProductPayload>) =>
    http.put<ProductResponse>(`/products/${id}`, payload),

  /**
   * Delete a product
   */
  delete: (id: string) =>
    http.delete<void>(`/products/${id}`),

  /**
   * Import products from CSV
   */
  import: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return http.upload<ProductImportResponse>('/products/import', formData);
  },
};
