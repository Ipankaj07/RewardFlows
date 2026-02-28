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
exports.PurchaseStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var PurchaseStatus;
(function (PurchaseStatus) {
    PurchaseStatus["PENDING"] = "PENDING";
    PurchaseStatus["COMPLETED"] = "COMPLETED";
    PurchaseStatus["CANCELLED"] = "CANCELLED";
    PurchaseStatus["REFUNDED"] = "REFUNDED";
})(PurchaseStatus || (exports.PurchaseStatus = PurchaseStatus = {}));
const PurchaseItemSchema = new mongoose_1.Schema({
    productId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    productName: {
        type: String,
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
    unitPrice: {
        type: Number,
        required: true,
        min: 0,
    },
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
}, { _id: false });
const PurchaseSchema = new mongoose_1.Schema({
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
    consultantId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    items: [PurchaseItemSchema],
    subtotal: {
        type: Number,
        required: true,
        min: 0,
    },
    tax: {
        type: Number,
        default: 0,
        min: 0,
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    commissionAmount: {
        type: Number,
        default: 0,
        min: 0,
    },
    loyaltyPointsEarned: {
        type: Number,
        default: 0,
        min: 0,
    },
    status: {
        type: String,
        enum: Object.values(PurchaseStatus),
        default: PurchaseStatus.COMPLETED,
    },
    invoiceNumber: {
        type: String,
        required: true,
        unique: true,
    },
    notes: {
        type: String,
    },
    idempotencyKey: {
        type: String,
        unique: true,
        sparse: true, // Allow null values
    },
}, {
    timestamps: true,
});
// Compound indexes for multi-tenant queries
PurchaseSchema.index({ orgId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, customerId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, consultantId: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, status: 1, createdAt: -1 });
PurchaseSchema.index({ orgId: 1, invoiceNumber: 1 }, { unique: true });
PurchaseSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true });
exports.default = mongoose_1.default.models.Purchase ||
    mongoose_1.default.model('Purchase', PurchaseSchema);
//# sourceMappingURL=Purchase.js.map