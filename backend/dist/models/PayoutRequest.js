"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PayoutMethod = exports.PayoutStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var PayoutStatus;
(function (PayoutStatus) {
    PayoutStatus["PENDING"] = "PENDING";
    PayoutStatus["APPROVED"] = "APPROVED";
    PayoutStatus["REJECTED"] = "REJECTED";
    PayoutStatus["PROCESSING"] = "PROCESSING";
    PayoutStatus["COMPLETED"] = "COMPLETED";
})(PayoutStatus || (exports.PayoutStatus = PayoutStatus = {}));
var PayoutMethod;
(function (PayoutMethod) {
    PayoutMethod["BANK_TRANSFER"] = "BANK_TRANSFER";
    PayoutMethod["CHECK"] = "CHECK";
    PayoutMethod["PAYPAL"] = "PAYPAL";
    PayoutMethod["CASH"] = "CASH";
})(PayoutMethod || (exports.PayoutMethod = PayoutMethod = {}));
const PayoutRequestSchema = new mongoose_1.Schema({
    orgId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
        index: true,
    },
    consultantId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
        min: 0,
    },
    method: {
        type: String,
        enum: Object.values(PayoutMethod),
        required: true,
    },
    status: {
        type: String,
        enum: Object.values(PayoutStatus),
        default: PayoutStatus.PENDING,
    },
    bankDetails: {
        accountName: String,
        accountNumber: String,
        routingNumber: String,
        bankName: String,
    },
    paypalEmail: {
        type: String,
    },
    checkAddress: {
        type: String,
    },
    requestedDate: {
        type: Date,
        default: Date.now,
    },
    processedDate: {
        type: Date,
    },
    completedDate: {
        type: Date,
    },
    notes: {
        type: String,
    },
    adminNotes: {
        type: String,
    },
}, {
    timestamps: true,
});
// Compound indexes for multi-tenant queries
PayoutRequestSchema.index({ orgId: 1, consultantId: 1, createdAt: -1 });
PayoutRequestSchema.index({ orgId: 1, status: 1, createdAt: -1 });
exports.default = mongoose_1.default.models.PayoutRequest ||
    mongoose_1.default.model('PayoutRequest', PayoutRequestSchema);
//# sourceMappingURL=PayoutRequest.js.map