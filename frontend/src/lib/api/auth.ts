/**
 * Auth API Service
 * Authentication-related API calls
 */

import type { LoginPayload, RegisterPayload } from '@/types';
import { http } from './client';
import type { LoginResponse, RegisterResponse } from './types';

export const authApi = {
  /**
   * Login with mobile/email and password
   */
  login: (payload: LoginPayload) =>
    http.post<LoginResponse>('/auth/login', payload),

  /**
   * Register a new organization and admin user
   */
  register: (payload: RegisterPayload) =>
    http.post<RegisterResponse>('/auth/register', payload),

  /**
   * Logout current user
   */
  logout: () => http.post<void>('/auth/logout'),

  /**
   * Get current authenticated user
   */
  me: () => http.get<{ user: import('@/types').AuthUser }>('/auth/me'),
};
