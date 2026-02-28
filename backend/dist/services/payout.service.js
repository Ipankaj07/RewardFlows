"use strict";
/**
 * Payout Service
 * Business logic for consultant commission payouts
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPayoutRequest = createPayoutRequest;
exports.processPayoutRequest = processPayoutRequest;
exports.completePayoutRequest = completePayoutRequest;
exports.getConsultantPayoutRequests = getConsultantPayoutRequests;
exports.getAllPayoutRequests = getAllPayoutRequests;
const mongoose_1 = __importDefault(require("mongoose"));
const CommissionTransaction_1 = __importStar(require("../models/CommissionTransaction"));
const PayoutRequest_1 = __importStar(require("../models/PayoutRequest"));
const Settings_1 = __importDefault(require("../models/Settings"));
const utils_1 = require("../utils");
const purchase_service_1 = require("./purchase.service");
/**
 * Create a payout request from a consultant
 */
async function createPayoutRequest(data) {
    // Load settings to get minimum payout amount
    const settings = await Settings_1.default.findOne({ orgId: data.orgId });
    if (!settings) {
        throw new utils_1.AppError('Organization settings not found', 404);
    }
    // Check if amount meets minimum requirement
    if (data.amount < settings.minimumPayoutAmount) {
        throw new utils_1.AppError(`Minimum payout amount is $${settings.minimumPayoutAmount}`, 400);
    }
    // Get consultant's commission balance
    const currentBalance = await (0, purchase_service_1.getCommissionBalance)(data.orgId, data.consultantId);
    // Check if consultant has sufficient balance
    if (currentBalance < data.amount) {
        throw new utils_1.AppError(`Insufficient balance. Requested: $${data.amount}, Available: $${currentBalance}`, 400);
    }
    // Validate payment method details
    if (data.method === PayoutRequest_1.PayoutMethod.BANK_TRANSFER && !data.bankDetails) {
        throw new utils_1.AppError('Bank details required for bank transfer', 400);
    }
    if (data.method === PayoutRequest_1.PayoutMethod.PAYPAL && !data.paypalEmail) {
        throw new utils_1.AppError('PayPal email required for PayPal payout', 400);
    }
    if (data.method === PayoutRequest_1.PayoutMethod.CHECK && !data.checkAddress) {
        throw new utils_1.AppError('Check address required for check payout', 400);
    }
    // Create payout request
    const payoutRequest = new PayoutRequest_1.default({
        orgId: data.orgId,
        consultantId: data.consultantId,
        amount: data.amount,
        method: data.method,
        status: PayoutRequest_1.PayoutStatus.PENDING,
        bankDetails: data.bankDetails,
        paypalEmail: data.paypalEmail,
        checkAddress: data.checkAddress,
        requestedDate: new Date(),
        notes: data.notes,
    });
    await payoutRequest.save();
    return payoutRequest;
}
/**
 * Process payout request (approve/reject) - Admin function
 */
async function processPayoutRequest(data) {
    const payoutRequest = await PayoutRequest_1.default.findOne({
        _id: data.payoutRequestId,
        orgId: data.orgId,
    });
    if (!payoutRequest) {
        throw new utils_1.AppError('Payout request not found', 404);
    }
    if (payoutRequest.status !== PayoutRequest_1.PayoutStatus.PENDING) {
        throw new utils_1.AppError(`Cannot process payout with status: ${payoutRequest.status}`, 400);
    }
    // Start MongoDB session for transaction
    const session = await mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // Update payout request status
        payoutRequest.status = data.status;
        payoutRequest.adminNotes = data.adminNotes;
        if (data.status === PayoutRequest_1.PayoutStatus.APPROVED) {
            payoutRequest.processedDate = new Date();
            payoutRequest.status = PayoutRequest_1.PayoutStatus.PROCESSING;
        }
        else if (data.status === PayoutRequest_1.PayoutStatus.REJECTED) {
            payoutRequest.processedDate = new Date();
        }
        await payoutRequest.save({ session });
        // If approved, create commission transaction (deduct balance)
        if (data.status === PayoutRequest_1.PayoutStatus.APPROVED || data.status === PayoutRequest_1.PayoutStatus.PROCESSING) {
            const currentBalance = await (0, purchase_service_1.getCommissionBalance)(data.orgId, payoutRequest.consultantId.toString());
            const commissionTransaction = new CommissionTransaction_1.default({
                orgId: data.orgId,
                consultantId: payoutRequest.consultantId,
                payoutRequestId: payoutRequest._id,
                type: CommissionTransaction_1.CommissionTransactionType.PAID_OUT,
                amount: -payoutRequest.amount, // Negative for deduction
                description: `Payout via ${payoutRequest.method}`,
                balanceAfter: (0, utils_1.roundToTwo)(currentBalance - payoutRequest.amount),
            });
            await commissionTransaction.save({ session });
        }
        // Commit transaction
        await session.commitTransaction();
        return payoutRequest;
    }
    catch (error) {
        // Rollback on error
        await session.abortTransaction();
        throw error;
    }
    finally {
        session.endSession();
    }
}
/**
 * Complete payout (mark as completed after funds transferred) - Admin function
 */
async function completePayoutRequest(orgId, payoutRequestId) {
    const payoutRequest = await PayoutRequest_1.default.findOneAndUpdate({
        _id: payoutRequestId,
        orgId,
        status: PayoutRequest_1.PayoutStatus.PROCESSING,
    }, {
        status: PayoutRequest_1.PayoutStatus.COMPLETED,
        completedDate: new Date(),
    }, { new: true });
    if (!payoutRequest) {
        throw new utils_1.AppError('Payout request not found or not in processing status', 404);
    }
    return payoutRequest;
}
/**
 * Get payout requests for a consultant
 */
async function getConsultantPayoutRequests(orgId, consultantId, limit = 50, skip = 0) {
    const requests = await PayoutRequest_1.default.find({
        orgId,
        consultantId,
    })
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .lean();
    const total = await PayoutRequest_1.default.countDocuments({
        orgId,
        consultantId,
    });
    return {
        requests,
        total,
        hasMore: skip + limit < total,
    };
}
/**
 * Get all payout requests for an organization (Admin)
 */
async function getAllPayoutRequests(orgId, status, limit = 50, skip = 0) {
    const filter = { orgId };
    if (status) {
        filter.status = status;
    }
    const requests = await PayoutRequest_1.default.find(filter)
        .populate('consultantId', 'firstName lastName mobile email')
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .lean();
    const total = await PayoutRequest_1.default.countDocuments(filter);
    return {
        requests,
        total,
        hasMore: skip + limit < total,
    };
}
//# sourceMappingURL=payout.service.js.map