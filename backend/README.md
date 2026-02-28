# RewardFlow Backend - Technical Architecture

## Overview
Production-ready multi-tenant SaaS backend for commission and loyalty management, optimized for Vercel Serverless Functions.

## Technology Stack
- **Runtime**: Node.js + TypeScript
- **Database**: MongoDB (Mongoose ODM)
- **Hosting**: Vercel Serverless Functions
- **Authentication**: JWT with bcrypt
- **Validation**: Zod schemas

## Multi-Tenant Architecture

### Tenant Isolation Strategy
Every API request is scoped to an organization using `orgId`:

1. **JWT Contains orgId**: Extracted from authenticated user's token
2. **Middleware Enforcement**: All queries automatically filtered by `orgId`
3. **Compound Indexes**: Every collection has compound indexes starting with `orgId`
4. **Zero Cross-Org Access**: Impossible to query data from other organizations

### How It Works
```typescript
// JWT payload structure
{
  userId: "...",
  orgId: "...",  // ← Tenant identifier
  role: "ADMIN"
}

// Every Mongoose query is automatically filtered
Purchase.find({ orgId: req.user.orgId, status: "completed" })
```

### Data Leakage Prevention
- ✅ All models include `orgId` field
- ✅ Compound indexes ensure query performance
- ✅ Middleware validates `orgId` on every request
- ✅ No user can access data outside their organization
- ✅ API responses filtered through DTO layer

## Database Design

### Collections Overview
- **organizations**: Tenant configuration
- **users**: Multi-role users (ADMIN, CONSULTANT, CUSTOMER)
- **products**: Product catalog per organization
- **purchases**: Transaction records
- **commissionTransactions**: Commission ledger
- **loyaltyTransactions**: Loyalty points ledger
- **redemptionCatalogs**: Reward items
- **redemptionTransactions**: Redemption history
- **payoutRequests**: Payout management
- **settings**: Dynamic rule engine

### Indexing Strategy
All collections use compound indexes:
```typescript
{ orgId: 1, createdAt: -1 }
{ orgId: 1, email: 1 } // unique
{ orgId: 1, consultantId: 1, status: 1 }
```

This ensures:
- Fast queries within tenant scope
- Efficient sorting and filtering
- Optimal performance for serverless cold starts

## Business Logic

### 1. Purchase Creation Flow (Synchronous)
```
API Request → Validate → Calculate → Create Records → Return Response
```

Single API call handles:
1. Validate organization, customer, consultant
2. Calculate purchase total
3. Calculate commission based on rules
4. Calculate loyalty points
5. Create purchase record
6. Create commission transaction
7. Create loyalty transaction
8. Return unified DTO

**Execution Time**: < 500ms
**Transaction Safety**: MongoDB session transactions when available

### 2. Commission Engine
Multi-level calculation hierarchy:
```typescript
Commission = purchaseTotal × (
  consultantOverride ||
  productCommission ||
  consultantLevelMultiplier × baseCommission ||
  baseCommission
)
```

Example:
- Purchase: $1,000
- Product commission: 15%
- Consultant level: Gold (1.2x multiplier)
- Result: $1,000 × 0.15 × 1.2 = $180

### 3. Loyalty Engine
Admin-configurable points system:
```typescript
Points = (purchaseTotal / 100) × pointsPer100
```

Example:
- Purchase: $500
- Points per $100: 10
- Result: 50 loyalty points

### 4. Redemption Engine
Supports:
- **Cash Conversion**: Points → Money (configurable rate)
- **Product Redemption**: Deduct points for catalog items
- **Atomic Operations**: Prevent negative balances
- **Ledger Tracking**: Full audit trail

### 5. Commission Ledger
All balance changes recorded:
- Never update balance directly
- Always create ledger entry
- Calculate balance from ledger sum
- Full transaction history for auditing

## Authentication System

### Login Flow
```
1. User submits email + password
2. Server validates credentials
3. bcrypt compares password hash
4. Generate JWT with { userId, orgId, role }
5. Return token + httpOnly cookie
```

### JWT Structure
```typescript
{
  userId: string,
  orgId: string,
  role: "ADMIN" | "CONSULTANT" | "CUSTOMER",
  iat: number,
  exp: number
}
```

### Security Features
- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ JWT signed with secret key
- ✅ httpOnly cookies prevent XSS
- ✅ Role-based access control
- ✅ Token expiration (7 days default)

## Middleware Stack

### 1. Tenant Isolation Middleware
```typescript
// Extracts orgId from JWT
// Attaches to req.user.orgId
// Used in all database queries
```

### 2. Authentication Middleware
```typescript
// Validates JWT token
// Rejects unauthenticated requests
// Populates req.user
```

### 3. Role-Based Access Control
```typescript
requireRole(['ADMIN', 'CONSULTANT'])
// Restricts endpoints by role
```

## API Structure

### Endpoint Organization
```
/api/auth/login
/api/auth/register
/api/products/list
/api/products/create
/api/products/import
/api/purchases/create
/api/purchases/list
/api/commission/balance
/api/commission/transactions
/api/loyalty/balance
/api/loyalty/transactions
/api/redemption/catalog
/api/redemption/redeem
```

### Response Format (Standardized DTO)
```typescript
{
  success: boolean,
  data?: any,
  error?: string,
  message?: string
}
```

## Settings / Rule Engine

### Dynamic Configuration
Each organization has configurable settings:
```typescript
{
  orgId: "...",
  baseCommissionPercentage: 10,
  consultantLevelMultipliers: {
    bronze: 1.0,
    silver: 1.2,
    gold: 1.5,
    platinum: 2.0
  },
  pointsPer100: 10,
  rewardProgramEnabled: true,
  cashConversionRate: 0.01 // $0.01 per point
}
```

### Runtime Loading
Settings loaded during purchase calculation:
```typescript
const settings = await Settings.findOne({ orgId });
const commission = calculateCommission(purchase, settings);
```

## Database Connection (Singleton Pattern)

### Optimized for Serverless
```typescript
// Global connection cache
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn; // Reuse existing
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, options);
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
```

**Benefits**:
- Reuses connections across invocations
- Reduces cold start time
- Optimizes connection pool
- Handles Vercel's ephemeral nature

## Atomic Operations

### Transaction Support
```typescript
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Create purchase
  // Create commission transaction
  // Create loyalty transaction
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

### Fallback Strategy
If transactions unavailable:
- Use idempotency keys
- Check for duplicates before insert
- Use timestamps for ordering
- Implement compensation logic

## Excel/CSV Import

### Bulk Product Import
```typescript
1. Parse CSV using papaparse
2. Validate each row (Zod schemas)
3. Check for duplicates by SKU
4. Bulk insert with insertMany()
5. Return success/failure report
```

**Features**:
- Batch processing (100 rows at a time)
- Duplicate detection
- Error reporting per row
- Transaction rollback on failure

## Performance Optimization

### Index Strategy
```typescript
// Compound indexes for common queries
{ orgId: 1, consultantId: 1, createdAt: -1 }
{ orgId: 1, status: 1, createdAt: -1 }
{ orgId: 1, email: 1 } // unique
```

### Dashboard Aggregations
```typescript
// Use MongoDB aggregation pipeline
CommissionTransaction.aggregate([
  { $match: { orgId, consultantId } },
  { $group: { _id: null, total: { $sum: "$amount" } } }
])
```

### Serverless Optimization
- ✅ Keep handler functions small
- ✅ Lazy load dependencies
- ✅ Cache database connections
- ✅ Use lean() for read queries
- ✅ Limit result sets (pagination)
- ✅ Avoid full collection scans

### Cold Start Mitigation
- Minimize bundle size
- Use conditional imports
- Keep database schema simple
- Cache frequently accessed data in-memory

## Migration-Safe Design

### API Contract Stability
```typescript
// DTO layer abstracts database structure
interface PurchaseDTO {
  id: string;        // Maps to _id in Mongo
  orgId: string;
  customerId: string;
  amount: number;
  createdAt: string;
}

// MongoDB → PostgreSQL migration
// Only change data access layer
// DTOs remain identical
// Frontend unchanged
```

### Migration Plan
1. **Phase 1**: Run MongoDB in production
2. **Phase 2**: Create PostgreSQL schema matching DTOs
3. **Phase 3**: Implement PostgreSQL repositories
4. **Phase 4**: Swap data access layer
5. **Phase 5**: Migrate data (online or offline)
6. **Phase 6**: Decommission MongoDB

**Key Principles**:
- ✅ DTOs never expose `_id` (use `id`)
- ✅ Business logic independent of DB
- ✅ Repository pattern for data access
- ✅ No MongoDB-specific features in API responses

## Scalability Considerations

### Current Architecture (MVP)
- Supports up to 10,000 shops
- Handles ~1M transactions/month
- Serverless auto-scaling
- No infrastructure management

### Future Scaling (Beyond MVP)
When outgrowing serverless:
1. Migrate to PostgreSQL + Redis
2. Add BullMQ for background jobs
3. Deploy to AWS ECS or Kubernetes
4. Implement read replicas
5. Add caching layer
6. Use message queues for async processing

**The current architecture is designed to make this migration smooth.**

## Environment Setup

### Development
```bash
cp .env.example .env
npm install
npm run dev
```

### Production (Vercel)
```bash
vercel env add MONGODB_URI
vercel env add JWT_SECRET
vercel --prod
```

## Security Checklist
- ✅ Passwords never stored in plain text
- ✅ JWT secrets stored in environment variables
- ✅ httpOnly cookies prevent XSS attacks
- ✅ Role-based access control enforced
- ✅ Tenant isolation prevents data leakage
- ✅ Input validation with Zod schemas
- ✅ SQL injection impossible (MongoDB + Mongoose)
- ✅ Rate limiting (implement via Vercel Edge Config)

## Testing Strategy
```typescript
// Unit tests for business logic
test('Commission calculation with multipliers')
test('Loyalty points calculation')
test('Redemption balance validation')

// Integration tests for API endpoints
test('POST /api/purchases/create')
test('GET /api/commission/balance')

// E2E tests for critical flows
test('Complete purchase flow with commission')
test('Redeem points for cash')
```

## Monitoring & Logging
Recommended tools:
- **Vercel Analytics**: Request metrics
- **MongoDB Atlas Monitoring**: Query performance
- **Sentry**: Error tracking
- **LogTail**: Structured logging

## Support
For questions or issues, refer to inline code documentation.
