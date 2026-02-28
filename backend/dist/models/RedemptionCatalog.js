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
exports.RedemptionItemType = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var RedemptionItemType;
(function (RedemptionItemType) {
    RedemptionItemType["CASH"] = "CASH";
    RedemptionItemType["PRODUCT"] = "PRODUCT";
    RedemptionItemType["VOUCHER"] = "VOUCHER";
})(RedemptionItemType || (exports.RedemptionItemType = RedemptionItemType = {}));
const RedemptionCatalogSchema = new mongoose_1.Schema({
    orgId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
        index: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    type: {
        type: String,
        enum: Object.values(RedemptionItemType),
        required: true,
    },
    pointsRequired: {
        type: Number,
        required: true,
        min: 0,
    },
    cashValue: {
        type: Number,
        min: 0,
    },
    imageUrl: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    stock: {
        type: Number,
        min: 0,
    },
}, {
    timestamps: true,
});
// Compound indexes for multi-tenant queries
RedemptionCatalogSchema.index({ orgId: 1, isActive: 1 });
RedemptionCatalogSchema.index({ orgId: 1, type: 1 });
exports.default = mongoose_1.default.models.RedemptionCatalog ||
    mongoose_1.default.model('RedemptionCatalog', RedemptionCatalogSchema);
//# sourceMappingURL=RedemptionCatalog.js.map