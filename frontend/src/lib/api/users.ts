/**
 * Users API Service
 * User management API calls
 */

import type { CreateUserPayload } from '@/types';
import { http } from './client';
import type { PaginationParams, UserResponse, UsersListResponse } from './types';

export interface UsersListParams extends PaginationParams {
  role?: string;
  search?: string;
}

export interface UpdateUserPayload extends Partial<CreateUserPayload> {
  isActive?: boolean;
}

export const usersApi = {
  /**
   * List users with optional filtering
   */
  list: (params?: UsersListParams) =>
    http.get<UsersListResponse>('/users', params),

  /**
   * Get a single user by ID
   */
  getById: (id: string) =>
    http.get<UserResponse>(`/users/${id}`),

  /**
   * Create a new user
   */
  create: (payload: CreateUserPayload) =>
    http.post<UserResponse>('/users', payload),

  /**
   * Update an existing user
   */
  update: (id: string, payload: UpdateUserPayload) =>
    http.put<UserResponse>(`/users/${id}`, payload),

  /**
   * Delete a user
   */
  delete: (id: string) =>
    http.delete<void>(`/users/${id}`),
};
