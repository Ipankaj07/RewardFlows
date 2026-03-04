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
const mongoose_1 = __importStar(require("mongoose"));
const SettingsSchema = new mongoose_1.Schema({
    orgId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true,
        unique: true,
        index: true,
    },
    // Organization Details
    organizationName: {
        type: String,
        default: '',
        trim: true,
    },
    organizationAddress: {
        type: String,
        default: '',
        trim: true,
    },
    organizationCity: {
        type: String,
        default: '',
        trim: true,
    },
    organizationState: {
        type: String,
        default: '',
        trim: true,
    },
    organizationZip: {
        type: String,
        default: '',
        trim: true,
    },
    organizationCountry: {
        type: String,
        default: '',
        trim: true,
    },
    organizationPhone: {
        type: String,
        default: '',
        trim: true,
    },
    organizationEmail: {
        type: String,
        default: '',
        trim: true,
        lowercase: true,
    },
    organizationGST: {
        type: String,
        default: '',
        trim: true,
    },
    organizationLogo: {
        type: String,
        default: '',
        trim: true,
    },
    currency: {
        type: String,
        enum: ['USD', 'INR', 'GBP', 'EUR'],
        default: 'INR',
    },
    baseCommissionPercentage: {
        type: Number,
        required: true,
        default: 10,
        min: 0,
        max: 100,
    },
    consultantLevelMultipliers: {
        bronze: {
            type: Number,
            default: 1.0,
            min: 0,
        },
        silver: {
            type: Number,
            default: 1.2,
            min: 0,
        },
        gold: {
            type: Number,
            default: 1.5,
            min: 0,
        },
        platinum: {
            type: Number,
            default: 2.0,
            min: 0,
        },
    },
    rewardProgramEnabled: {
        type: Boolean,
        default: true,
    },
    pointsPer100: {
        type: Number,
        default: 10,
        min: 0,
    },
    cashConversionRate: {
        type: Number,
        default: 0.01, // $0.01 per point
        min: 0,
    },
    defaultTaxRate: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    invoicePrefix: {
        type: String,
        default: 'INV',
        trim: true,
        uppercase: true,
    },
    nextInvoiceNumber: {
        type: Number,
        default: 1000,
        min: 1,
    },
    minimumPayoutAmount: {
        type: Number,
        default: 50,
        min: 0,
    },
    payoutProcessingDays: {
        type: Number,
        default: 7,
        min: 0,
    },
}, {
    timestamps: true,
});
// Only one settings document per organization
SettingsSchema.index({ orgId: 1 }, { unique: true });
exports.default = mongoose_1.default.models.Settings ||
    mongoose_1.default.model('Settings', SettingsSchema);
//# sourceMappingURL=Settings.js.map