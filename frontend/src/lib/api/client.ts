/**
 * API Client Configuration
 * Centralized Axios instance with interceptors and error handling
 */

import type { ApiResponse } from '@/types';
import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';

// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
const REQUEST_TIMEOUT = 30000; // 30 seconds

// ─── Error Types ─────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── Client Factory ──────────────────────────────────────────────────────────

function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: REQUEST_TIMEOUT,
    withCredentials: true,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // Attach JWT token as Authorization header for cross-origin requests
      const token = typeof window !== 'undefined'
        ? localStorage.getItem('rf_token')
        : null;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiResponse>) => {
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'An unexpected error occurred';

      const statusCode = error.response?.status || 500;

      return Promise.reject(new ApiError(message, statusCode));
    }
  );

  return client;
}

export const apiClient = createApiClient();

// ─── Request Helper ──────────────────────────────────────────────────────────

/**
 * Generic request handler that unwraps API responses
 * @template T - Expected response data type
 */
export async function request<T>(
  config: AxiosRequestConfig
): Promise<T> {
  const response = await apiClient.request<ApiResponse<T>>(config);
  
  if (!response.data.success) {
    throw new ApiError(response.data.error || 'Request failed');
  }
  
  return response.data.data as T;
}

// ─── HTTP Method Helpers ─────────────────────────────────────────────────────

export const http = {
  get: <T>(url: string, params?: object) =>
    request<T>({ method: 'GET', url, params }),

  post: <T>(url: string, data?: unknown) =>
    request<T>({ method: 'POST', url, data }),

  put: <T>(url: string, data?: unknown) =>
    request<T>({ method: 'PUT', url, data }),

  patch: <T>(url: string, data?: unknown) =>
    request<T>({ method: 'PATCH', url, data }),

  delete: <T>(url: string) =>
    request<T>({ method: 'DELETE', url }),

  upload: <T>(url: string, formData: FormData) =>
    request<T>({
      method: 'POST',
      url,
      data: formData,
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export default apiClient;
