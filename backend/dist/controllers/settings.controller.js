"use strict";
/**
 * Settings Controller
 * Handles organization settings endpoints
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSettings = getSettings;
exports.updateSettings = updateSettings;
const database_1 = require("../config/database");
const middleware_1 = require("../middleware");
const Settings_1 = __importDefault(require("../models/Settings"));
const utils_1 = require("../utils");
// Default settings for new organizations
const DEFAULT_SETTINGS = {
    currency: 'USD',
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
    payoutMethods: ['BANK_TRANSFER', 'PAYPAL'],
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
async function getSettings(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
    let settings = await Settings_1.default.findOne(tenantFilter).lean();
    // Create default settings if not found
    if (!settings) {
        await Settings_1.default.create({
            orgId: tenantFilter.orgId,
            ...DEFAULT_SETTINGS,
        });
        // Re-fetch with lean to get consistent type
        settings = await Settings_1.default.findOne(tenantFilter).lean();
    }
    return (0, utils_1.successResponse)(res, { settings });
}
/**
 * PUT /api/settings
 * Update organization settings
 */
async function updateSettings(req, res) {
    await (0, database_1.connectDB)();
    const tenantFilter = (0, middleware_1.getTenantFilter)(req);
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
    const filteredUpdates = {};
    for (const field of allowedFields) {
        if (updates[field] !== undefined) {
            filteredUpdates[field] = updates[field];
        }
    }
    const settings = await Settings_1.default.findOneAndUpdate(tenantFilter, { $set: filteredUpdates }, { new: true, upsert: true, runValidators: true });
    return (0, utils_1.successResponse)(res, { settings }, 'Settings updated successfully');
}
//# sourceMappingURL=settings.controller.js.map