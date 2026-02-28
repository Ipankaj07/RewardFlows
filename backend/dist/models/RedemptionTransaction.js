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
exports.RedemptionStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var RedemptionStatus;
(function (RedemptionStatus) {
    RedemptionStatus["PENDING"] = "PENDING";
    RedemptionStatus["COMPLETED"] = "COMPLETED";
    RedemptionStatus["CANCELLED"] = "CANCELLED";
    RedemptionStatus["SHIPPED"] = "SHIPPED";
    RedemptionStatus["DELIVERED"] = "DELIVERED";
})(RedemptionStatus || (exports.RedemptionStatus = RedemptionStatus = {}));
const RedemptionTransactionSchema = new mongoose_1.Schema({
    orgId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
        index: true,
    },
    customerId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    catalogItemId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'RedemptionCatalog',
        required: true,
    },
    catalogItemName: {
        type: String,
        required: true,
    },
    pointsDeducted: {
        type: Number,
        required: true,
        min: 0,
    },
    cashValue: {
        type: Number,
        min: 0,
    },
    status: {
        type: String,
        enum: Object.values(RedemptionStatus),
        default: RedemptionStatus.PENDING,
    },
    shippingAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String,
    },
    trackingNumber: {
        type: String,
    },
    notes: {
        type: String,
    },
}, {
    timestamps: true,
});
// Compound indexes for multi-tenant queries
RedemptionTransactionSchema.index({ orgId: 1, customerId: 1, createdAt: -1 });
RedemptionTransactionSchema.index({ orgId: 1, status: 1, createdAt: -1 });
exports.default = mongoose_1.default.models.RedemptionTransaction ||
    mongoose_1.default.model('RedemptionTransaction', RedemptionTransactionSchema);
//# sourceMappingURL=RedemptionTransaction.js.map