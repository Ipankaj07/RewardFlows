# RewardFlow - System Architecture

## 🎯 Project Overview

**RewardFlow** is a multi-tenant SaaS platform for managing commissions and loyalty programs. Built with a modern tech stack featuring Next.js frontend, Express.js backend, and MongoDB database.

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     Next.js 14+ (App Router)                         │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐            │    │
│  │  │  Login   │  │ Register │  │Dashboard │  │ Settings │            │    │
│  │  │(Mobile/  │  │(Mobile   │  │(Admin    │  │(Org      │            │    │
│  │  │ Email)   │  │ First)   │  │ Only)    │  │ Config)  │            │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘            │    │
│  │                                                                      │    │
│  │  Components: Charts, Invoice, Modal, CurrencyIcon, etc.             │    │
│  │  Context: AuthContext (JWT + User State)                            │    │
│  │  Styling: Tailwind CSS                                               │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                                   │ HTTP/REST API (JSON)
                                   │ JWT in httpOnly Cookies
                                   ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API LAYER                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     Express.js + TypeScript                          │    │
│  │                                                                      │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │                        ROUTES                                │    │    │
│  │  │  /api/auth      → Authentication (login, register, logout)  │    │    │
│  │  │  /api/dashboard → Stats & Analytics (Admin only)            │    │    │
│  │  │  /api/users     → User Management (Admin only)              │    │    │
│  │  │  /api/products  → Product CRUD + CSV Import                 │    │    │
│  │  │  /api/purchases → Purchase Creation & Listing               │    │    │
│  │  │  /api/commission→ Commission Balance & Transactions         │    │    │
│  │  │  /api/loyalty   → Loyalty Points & Transactions             │    │    │
│  │  │  /api/redemption→ Catalog & Redemption                      │    │    │
│  │  │  /api/settings  → Organization Settings                     │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  │                                                                      │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │                      MIDDLEWARE                              │    │    │
│  │  │  • authenticate     - JWT verification                      │    │    │
│  │  │  • requireAdmin     - Admin role check                      │    │    │
│  │  │  • requireRole([])  - Role-based access                     │    │    │
│  │  │  • validateBody()   - Zod schema validation                 │    │    │
│  │  │  • getTenantFilter()- Multi-tenant isolation                │    │    │
│  │  │  • asyncHandler()   - Error handling wrapper                │    │    │
│  │  │  • errorHandler()   - Global error handler                  │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  │                                                                      │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │                      CONTROLLERS                             │    │    │
│  │  │  auth.controller.ts      - Login, Register, Logout          │    │    │
│  │  │  dashboard.controller.ts - Dashboard statistics             │    │    │
│  │  │  users.controller.ts     - User CRUD operations             │    │    │
│  │  │  products.controller.ts  - Product management               │    │    │
│  │  │  purchases.controller.ts - Purchase handling                │    │    │
│  │  │  commission.controller.ts- Commission queries               │    │    │
│  │  │  loyalty.controller.ts   - Loyalty point queries            │    │    │
│  │  │  redemption.controller.ts- Redemption handling              │    │    │
│  │  │  settings.controller.ts  - Settings management              │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  │                                                                      │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │                       SERVICES                               │    │    │
│  │  │  purchase.service.ts   - Purchase processing + calculations │    │    │
│  │  │  redemption.service.ts - Points redemption logic            │    │    │
│  │  │  payout.service.ts     - Commission payout processing       │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │
                                   │ Mongoose ODM
                                   ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATABASE LAYER                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         MongoDB                                      │    │
│  │                                                                      │    │
│  │  Collections:                                                        │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │organizations│ │   users     │ │  products   │ │  purchases  │    │    │
│  │  │             │ │  (mobile,   │ │  (category, │ │  (items[],  │    │    │
│  │  │             │ │   email?)   │ │   SKU)      │ │   invoice)  │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  │                                                                      │    │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │    │
│  │  │ commission  │ │  loyalty    │ │ redemption  │ │ redemption  │    │    │
│  │  │Transactions │ │Transactions │ │  Catalog    │ │Transactions │    │    │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │    │
│  │                                                                      │    │
│  │  ┌─────────────┐ ┌─────────────┐                                    │    │
│  │  │   payout    │ │  settings   │                                    │    │
│  │  │  Requests   │ │ (org config)│                                    │    │
│  │  └─────────────┘ └─────────────┘                                    │    │
│  │                                                                      │    │
│  │  All collections indexed with { orgId: 1, ... } for tenant isolation│    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Multi-Tenant Architecture

### Tenant Isolation Strategy

Every API request is automatically scoped to an organization:

```typescript
// 1. JWT contains orgId and mobile
{
  userId: "user123",
  orgId: "org456",    // ← Tenant identifier
  role: "ADMIN",
  mobile: "9876543210"
}

// 2. Middleware extracts orgId from JWT
req.user = { userId, orgId, role, mobile };

// 3. All database queries include orgId filter
const products = await Product.find({
  orgId: req.user.orgId,  // ← Automatic tenant isolation
  isActive: true
});
```

### Security Guarantees

✅ **Zero Cross-Tenant Access**: Impossible to query data from other organizations  
✅ **Compound Indexes**: Every collection indexed on `{ orgId, ... }`  
✅ **Middleware Enforcement**: `getTenantFilter()` ensures orgId is always present  
✅ **Role-Based Access**: Dashboard stats restricted to ADMIN role only

---

## 👤 User Model (Mobile-First)

### Authentication Fields

```typescript
interface IUser {
  _id: ObjectId;
  orgId: ObjectId;           // Tenant isolation
  mobile: string;            // PRIMARY identifier (required)
  email?: string;            // Optional secondary contact
  password: string;          // Hashed with bcrypt
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'CONSULTANT' | 'CUSTOMER';
  consultantLevel?: 'bronze' | 'silver' | 'gold' | 'platinum';
  referredBy?: ObjectId;     // For referral tracking
  isActive: boolean;
  commissionBalance: number;
  loyaltyPoints: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Login Flow

```
User enters credentials → API validates mobile OR email → JWT issued → Cookie set
                              ↓
                   { mobile?, email?, password }
                              ↓
              User.findOne({ orgId, $or: [{ mobile }, { email }] })
```

---

## 💾 Database Schema Design

### Collection Relationships

```
organizations (1) ───────────────────────────────────────────────────────┐
       │                                                                  │
       │ 1:N                                                             │
       ↓                                                                  │
    users ◄──────────────────────────────────────────────────────────────┤
       │                                                                  │
       │ consultant → purchases.consultantId                             │
       │ customer   → purchases.customerId                               │
       ↓                                                                  │
  purchases ◄────────────────────────────────────────────────────────────┤
       │                                                                  │
       │ 1:N embedded items[]                                            │
       │ 1:1 → commissionTransaction                                     │
       │ 1:1 → loyaltyTransaction                                        │
       ↓                                                                  │
commissionTransactions ◄─────────────────────────────────────────────────┤
loyaltyTransactions    ◄─────────────────────────────────────────────────┤
       │                                                                  │
       │ 1:1 → redemptionTransactions (when redeemed)                    │
       ↓                                                                  │
redemptionCatalog ◄──────────────────────────────────────────────────────┤
redemptionTransactions ◄─────────────────────────────────────────────────┤
payoutRequests    ◄──────────────────────────────────────────────────────┤
settings          ◄──────────────────────────────────────────────────────┘
```

### Indexing Strategy

```javascript
// Users - compound indexes for efficient lookups
{ orgId: 1, mobile: 1 }     // unique - primary lookup
{ orgId: 1, email: 1 }      // sparse - optional email lookup
{ orgId: 1, role: 1 }       // filter by role

// Products
{ orgId: 1, sku: 1 }        // unique - product lookup
{ orgId: 1, category: 1 }   // filter by category
{ orgId: 1, isActive: 1 }   // active products

// Purchases
{ orgId: 1, createdAt: -1 } // recent purchases
{ orgId: 1, customerId: 1 } // customer's purchases
{ orgId: 1, consultantId: 1}// consultant's purchases
{ orgId: 1, invoiceNumber: 1}// invoice lookup

// Transactions
{ orgId: 1, userId: 1, createdAt: -1 } // user transaction history
```

---

## 🔄 Purchase Processing Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         Purchase Creation Flow                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. API Request                                                              │
│     POST /api/purchases                                                      │
│     { customerId, consultantId?, items: [{ productId, quantity }] }         │
│                                                                              │
│  2. Validation                                                               │
│     ├── Verify customer exists in org                                       │
│     ├── Verify consultant exists (if provided)                              │
│     ├── Verify all products exist and are active                            │
│     └── Check idempotency key                                               │
│                                                                              │
│  3. Calculations                                                             │
│     ├── Calculate line item subtotals                                       │
│     ├── Calculate purchase total                                            │
│     ├── Calculate commission (if consultant)                                │
│     │   └── Priority: Product override → Consultant level → Base rate      │
│     └── Calculate loyalty points                                            │
│         └── Priority: Product override → Points per 100                     │
│                                                                              │
│  4. Database Operations (Atomic Transaction)                                 │
│     ├── Create Purchase record with embedded items                          │
│     ├── Create CommissionTransaction (credit consultant)                    │
│     ├── Update consultant.commissionBalance                                 │
│     ├── Create LoyaltyTransaction (credit customer)                         │
│     ├── Update customer.loyaltyPoints                                       │
│     └── Generate invoice number                                             │
│                                                                              │
│  5. Response                                                                 │
│     { purchase, commissionEarned, loyaltyPointsEarned }                     │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 💰 Commission Calculation Engine

### Priority Hierarchy

```
1. Consultant-specific override (highest priority)
   └── user.commissionOverride = 15%

2. Product-specific commission
   └── product.commissionPercentage = 12%

3. Consultant level multiplier
   └── settings.consultantLevelMultipliers.gold = 1.5x

4. Base commission rate (fallback)
   └── settings.baseCommissionPercentage = 10%
```

### Calculation Example

```typescript
// Purchase: $1,000
// Consultant Level: Gold (1.5x multiplier)
// Base Commission: 10%
// Product Override: None

const commission = purchaseTotal * (baseRate / 100) * levelMultiplier;
// $1,000 × 0.10 × 1.5 = $150 commission
```

---

## ⭐ Loyalty Points System

### Points Calculation

```typescript
// Settings
pointsPer100: 5  // 5 points per $100 spent

// Product Override (optional)
product.loyaltyPointsOverride: 10  // 10 points per unit of this product

// Calculation
points = floor(purchaseTotal / 100) * pointsPer100
// or if product has override
points = quantity * product.loyaltyPointsOverride
```

### Redemption Options

1. **Catalog Item**: Exchange points for products/vouchers
2. **Cash Conversion**: Convert points to cash at configurable rate

---

## 🔑 Authentication & Authorization

### JWT Token Structure

```json
{
  "userId": "65abc123...",
  "orgId": "65xyz789...",
  "role": "ADMIN",
  "mobile": "9876543210",
  "email": "user@example.com",
  "iat": 1709316000,
  "exp": 1709402400
}
```

### Role Permissions Matrix

| Resource | ADMIN | CONSULTANT | CUSTOMER |
|----------|-------|------------|----------|
| Dashboard Stats | ✅ | ❌ | ❌ |
| User Management | ✅ CRUD | ❌ | ❌ |
| Product Management | ✅ CRUD | 👁️ View | 👁️ View |
| Create Purchase | ✅ | ✅ | ❌ |
| View Purchases | ✅ All | 👤 Own | 👤 Own |
| Commission Balance | ✅ All | 👤 Own | ❌ |
| Loyalty Balance | ✅ All | ❌ | 👤 Own |
| Redemption | ✅ | ❌ | ✅ |
| Settings | ✅ CRUD | 👁️ View | 👁️ View |

### Middleware Chain

```typescript
// Route protection example
router.get('/stats', 
  authenticate,      // Verify JWT
  requireAdmin,      // Check role === 'ADMIN'
  asyncHandler(getDashboardStats)
);

router.post('/users',
  authenticate,
  requireAdmin,
  validateBody(createUserSchema),
  asyncHandler(createUser)
);
```

---

## 🧾 Invoice System

### Invoice Data Structure

```typescript
interface Invoice {
  invoiceNumber: string;     // Auto-generated: INV-001001
  purchaseId: ObjectId;
  
  organization: {
    name: string;
    address: string;
    phone: string;
    email: string;
    gst?: string;
  };
  
  customer: {
    name: string;
    mobile: string;          // Always shown
    email?: string;          // Shown if available
  };
  
  consultant?: {
    name: string;
    mobile: string;
    email?: string;
  };
  
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  
  subtotal: number;
  tax: number;
  total: number;
  loyaltyPointsEarned: number;
  
  createdAt: Date;
}
```

### Export Options
- **Print**: Browser print dialog with print-optimized CSS
- **PDF Download**: Client-side generation using jsPDF + html2canvas

---

## 💱 Currency Configuration

### Supported Currencies

```typescript
const CURRENCIES = {
  INR: { symbol: '₹', locale: 'en-IN', name: 'Indian Rupee' },
  USD: { symbol: '$', locale: 'en-US', name: 'US Dollar' },
  GBP: { symbol: '£', locale: 'en-GB', name: 'British Pound' },
  EUR: { symbol: '€', locale: 'de-DE', name: 'Euro' }
};
```

### Dynamic Currency Display

```typescript
// CurrencyIcon component renders appropriate symbol
<CurrencyIcon className="h-4 w-4" />

// Formatting utility
formatCurrency(amount, currencyCode) 
// Returns: "₹1,000.00" for INR
```

---

## 📊 Settings Schema

```typescript
interface Settings {
  orgId: ObjectId;
  
  // Organization Details
  organizationName: string;
  organizationAddress?: string;
  organizationCity?: string;
  organizationState?: string;
  organizationZip?: string;
  organizationCountry?: string;
  organizationPhone?: string;
  organizationEmail?: string;
  organizationGST?: string;
  organizationLogo?: string;
  
  // Currency
  currency: 'INR' | 'USD' | 'GBP' | 'EUR';  // Default: INR
  
  // Commission Rules
  baseCommissionPercentage: number;          // Default: 10
  consultantLevelMultipliers: {
    bronze: number;    // Default: 1.0
    silver: number;    // Default: 1.25
    gold: number;      // Default: 1.5
    platinum: number;  // Default: 2.0
  };
  
  // Loyalty Rules
  pointsPer100: number;           // Default: 5
  cashConversionRate: number;     // Default: 100 (points per $1)
  
  // Payout Rules
  minimumPayoutAmount: number;    // Default: 100
  payoutMethods: PayoutMethod[];  // BANK_TRANSFER, CHECK, etc.
}
```

---

## 🚀 Performance Optimizations

### Database
- **Compound Indexes**: All queries use indexed fields
- **Lean Queries**: Using `.lean()` for read operations
- **Selective Population**: Only populating required fields
- **Pagination**: All list endpoints support pagination

### Frontend
- **Code Splitting**: Next.js automatic code splitting
- **Image Optimization**: Next.js Image component
- **Skeleton Loading**: UI feedback during data fetching
- **Optimistic Updates**: Immediate UI feedback

### API
- **Connection Pooling**: Singleton MongoDB connection
- **Request Validation**: Early rejection of invalid requests
- **Error Boundaries**: Graceful error handling

---

## 🔒 Security Measures

1. **Authentication**
   - JWT tokens with 24-hour expiry
   - httpOnly cookies prevent XSS
   - Secure cookie flag in production

2. **Password Security**
   - bcrypt hashing with 10 salt rounds
   - No plaintext password storage

3. **Input Validation**
   - Zod schema validation on all inputs
   - SQL injection prevention (NoSQL)
   - XSS prevention (React escaping)

4. **Authorization**
   - Role-based access control
   - Resource-level permissions
   - Tenant isolation middleware

5. **Data Protection**
   - Multi-tenant data isolation
   - No cross-organization access
   - Audit logging ready

---

## 📁 File Structure Summary

```
RewardFlow/
├── backend/
│   ├── src/
│   │   ├── config/database.ts       # MongoDB connection
│   │   ├── controllers/             # 9 controllers
│   │   ├── middleware/index.ts      # Auth, validation, errors
│   │   ├── models/                  # 10 Mongoose models
│   │   ├── routes/                  # 9 route files
│   │   ├── services/                # 3 business logic services
│   │   ├── types/                   # TypeScript interfaces
│   │   ├── utils/                   # Helper functions
│   │   ├── validators/              # Zod schemas
│   │   ├── app.ts                   # Express setup
│   │   └── server.ts                # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/                     # 9 page routes
│   │   ├── components/              # 13 UI components
│   │   ├── context/                 # Auth context
│   │   ├── hooks/                   # Custom hooks
│   │   ├── lib/                     # API client, utils
│   │   └── types/                   # TypeScript types
│   └── package.json
│
├── ARCHITECTURE.md                   # This file
├── IMPLEMENTATION_SUMMARY.md
└── README.md
```
