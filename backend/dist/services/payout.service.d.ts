/**
 * Payout Service
 * Business logic for consultant commission payouts
 */
import mongoose from 'mongoose';
import { IPayoutRequest, PayoutMethod, PayoutStatus } from '../models/PayoutRequest';
interface CreatePayoutRequestDTO {
    orgId: string;
    consultantId: string;
    amount: number;
    method: PayoutMethod;
    bankDetails?: {
        accountName: string;
        accountNumber: string;
        routingNumber: string;
        bankName: string;
    };
    paypalEmail?: string;
    checkAddress?: string;
    notes?: string;
}
interface ProcessPayoutDTO {
    orgId: string;
    payoutRequestId: string;
    status: PayoutStatus;
    adminNotes?: string;
}
/**
 * Create a payout request from a consultant
 */
export declare function createPayoutRequest(data: CreatePayoutRequestDTO): Promise<IPayoutRequest>;
/**
 * Process payout request (approve/reject) - Admin function
 */
export declare function processPayoutRequest(data: ProcessPayoutDTO): Promise<IPayoutRequest>;
/**
 * Complete payout (mark as completed after funds transferred) - Admin function
 */
export declare function completePayoutRequest(orgId: string, payoutRequestId: string): Promise<IPayoutRequest>;
/**
 * Get payout requests for a consultant
 */
export declare function getConsultantPayoutRequests(orgId: string, consultantId: string, limit?: number, skip?: number): Promise<{
    requests: (mongoose.FlattenMaps<IPayoutRequest> & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    total: number;
    hasMore: boolean;
}>;
/**
 * Get all payout requests for an organization (Admin)
 */
export declare function getAllPayoutRequests(orgId: string, status?: PayoutStatus, limit?: number, skip?: number): Promise<{
    requests: (mongoose.FlattenMaps<IPayoutRequest> & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    total: number;
    hasMore: boolean;
}>;
export {};
//# sourceMappingURL=payout.service.d.ts.map