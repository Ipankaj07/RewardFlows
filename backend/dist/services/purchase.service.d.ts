/**
 * Purchase Service
 * Business logic for purchase transactions
 */
import { IPurchase } from '../models/Purchase';
interface PurchaseItem {
    productId: string;
    quantity: number;
}
/**
 * Complete purchase creation flow
 */
export declare function createPurchase(orgId: string, customerId: string, consultantId: string | undefined, items: PurchaseItem[], idempotencyKey: string): Promise<IPurchase>;
/**
 * Get commission balance for a consultant
 */
export declare function getCommissionBalance(orgId: string, consultantId: string): Promise<number>;
export {};
//# sourceMappingURL=purchase.service.d.ts.map