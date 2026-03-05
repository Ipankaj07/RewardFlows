/**
 * Settings Controller
 * Handles organization settings endpoints
 */

import { Response } from 'express';
import { connectDB } from '../config/database';
import { getTenantFilter } from '../middleware';
import Settings from '../models/Settings';
import { AuthenticatedRequest } from '../types';
import { successResponse } from '../utils';

// Default settings for new organizations
const DEFAULT_SETTINGS = {
  currency: 'INR',
  baseCommissionPercentage: 10,
  consultantLevelMultipliers: {
    bronze: 1.0,
    silver: 1.2,
    gold: 1.5,
    platinum: 2.0,
  },
  pointsPer100: 10,
  cashConversionRate: 0.01,
  minimumPayoutAmount: 50,
  payoutMethods: ['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER'],
  organizationName: '',
  organizationAddress: '',
  organizationCity: '',
  organizationState: '',
  organizationZip: '',
  organizationCountry: '',
  organizationPhone: '',
  organizationEmail: '',
  organizationGST: '',
  organizationLogo: '',
};

/**
 * GET /api/settings
 * Get organization settings
 */
export async function getSettings(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);

  let settings = await Settings.findOne(tenantFilter).lean();

  // Create default settings if not found
  if (!settings) {
    await Settings.create({
      orgId: tenantFilter.orgId,
      ...DEFAULT_SETTINGS,
    });
    // Re-fetch with lean to get consistent type
    settings = await Settings.findOne(tenantFilter).lean();
  }

  return successResponse(res, { settings });
}

/**
 * PUT /api/settings
 * Update organization settings
 */
export async function updateSettings(req: AuthenticatedRequest, res: Response) {
  await connectDB();

  const tenantFilter = getTenantFilter(req);
  const updates = req.body;

  // Only allow specific fields to be updated
  const allowedFields = [
    'currency',
    'baseCommissionPercentage',
    'consultantLevelMultipliers',
    'pointsPer100',
    'cashConversionRate',
    'minimumPayoutAmount',
    'payoutMethods',
    'organizationName',
    'organizationAddress',
    'organizationCity',
    'organizationState',
    'organizationZip',
    'organizationCountry',
    'organizationPhone',
    'organizationEmail',
    'organizationGST',
    'organizationLogo',
  ];

  const filteredUpdates: any = {};
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      filteredUpdates[field] = updates[field];
    }
  }

  const settings = await Settings.findOneAndUpdate(
    tenantFilter,
    { $set: filteredUpdates },
    { new: true, upsert: true, runValidators: true }
  );

  return successResponse(res, { settings }, 'Settings updated successfully');
}
