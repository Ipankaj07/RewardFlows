/**
 * API Module - Re-export from new structure
 * @deprecated Import from '@/lib/api' folder instead
 */

export {
    ApiError, apiClient, authApi,
    commissionApi,
    dashboardApi,
    http,
    loyaltyApi,
    productsApi,
    purchasesApi,
    redemptionApi,
    request,
    settingsApi,
    usersApi
} from './api/index';

export type * from './api/types';

export default import('./api/client').then((m) => m.apiClient);

