/**
 * Settings API Service
 * Organization settings API calls
 */

import type { UpdateSettingsPayload } from '@/types';
import { http } from './client';
import type { SettingsResponse } from './types';

export const settingsApi = {
  /**
   * Get organization settings
   */
  get: () =>
    http.get<SettingsResponse>('/settings'),

  /**
   * Update organization settings
   */
  update: (payload: UpdateSettingsPayload) =>
    http.put<SettingsResponse>('/settings', payload),
};
