# RewardFlow Backend - Development Guide

## Setup Local Development Environment

### Prerequisites
- Node.js 18+ installed
- MongoDB installed locally OR MongoDB Atlas account
- Git
- Code editor (VS Code recommended)

### Installation

```bash
# Clone repository
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your settings
# Set MONGODB_URI to your local MongoDB or Atlas connection string
```

---

## Environment Variables

Create `.env` file in the backend directory:

```env
MONGODB_URI=mongodb://localhost:27017/rewardflow
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
JWT_EXPIRES_IN=7d
COOKIE_NAME=rewardflow_token
COOKIE_MAX_AGE=604800000
FRONTEND_URL=http://localhost:3000
```

---

## Running Locally

### Option 1: Vercel Dev Server (Recommended)

```bash
npm run dev
```

This starts the Vercel development server at `http://localhost:3000`

### Option 2: Node.js Directly (Alternative)

If you want to test without Vercel CLI, you can create a simple Express wrapper:

```bash
# Install additional dev dependencies
npm install --save-dev express ts-node @types/express

# Create dev server (see below)
```

---

## Project Structure

```
backend/
├── api/                    # Vercel serverless functions
│   ├── auth/
│   │   ├── login.ts
│   │   ├── register.ts
│   │   └── logout.ts
│   ├── users/
│   │   ├── create.ts
│   │   └── list.ts
│   ├── products/
│   │   ├── create.ts
│   │   ├── list.ts
│   │   └── import.ts
│   ├── purchases/
│   │   ├── create.ts
│   │   └── list.ts
│   ├── commission/
│   │   └── balance.ts
│   ├── loyalty/
│   │   └── balance.ts
│   ├── redemption/
│   │   ├── catalog.ts
│   │   └── redeem.ts
│   └── settings/
│       ├── index.ts
│       └── update.ts
├── models/                 # Mongoose schemas
│   ├── Organization.ts
│   ├── User.ts
│   ├── Product.ts
│   ├── Purchase.ts
│   ├── CommissionTransaction.ts
│   ├── LoyaltyTransaction.ts
│   ├── RedemptionCatalog.ts
│   ├── RedemptionTransaction.ts
│   ├── PayoutRequest.ts
│   └── Settings.ts
├── services/               # Business logic
│   ├── purchaseService.ts
│   ├── redemptionService.ts
│   └── payoutService.ts
├── middleware/             # Express-style middleware
│   └── auth.ts
├── lib/                    # Utilities
│   ├── mongodb.ts
│   ├── auth.ts
│   └── helpers.ts
├── package.json
├── tsconfig.json
├── vercel.json
└── README.md
```

---

## Database Setup

### Local MongoDB

```bash
# Install MongoDB (MacOS)
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Verify connection
mongosh
```

### MongoDB Atlas (Cloud)

1. Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Get connection string
3. Update `.env` with connection string

---

## Testing APIs

### Using cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "organizationName": "Test Org",
    "domain": "testorg",
    "email": "admin@test.com",
    "password": "Test123",
    "firstName": "Admin",
    "lastName": "User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@test.com",
    "password": "Test123"
  }'

# Create Product (with token)
curl -X POST http://localhost:3000/api/products/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Test Product",
    "sku": "TEST001",
    "price": 99.99,
    "commissionPercentage": 15
  }'
```

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Import the API collection (create one based on API_DOCUMENTATION.md)
3. Set environment variables:
   - `baseUrl`: `http://localhost:3000/api`
   - `token`: (will be set after login)

---

## Code Style & Best Practices

### TypeScript Guidelines

```typescript
// ✅ Good: Explicit types
interface CreateUserDTO {
  email: string;
  password: string;
  firstName: string;
}

// ✅ Good: Async/await
async function createUser(data: CreateUserDTO): Promise<IUser> {
  const user = await User.create(data);
  return user;
}

// ❌ Bad: Any type
function doSomething(data: any) {
  // Avoid using 'any'
}
```

### Error Handling

```typescript
// ✅ Good: Use ApiError class
if (!user) {
  throw new ApiError('User not found', 404);
}

// ✅ Good: Try-catch in services
try {
  await user.save();
} catch (error) {
  throw new ApiError('Failed to save user', 500);
}

// ✅ Good: asyncHandler wrapper
export default asyncHandler(async (req, res) => {
  // Your code here
  // Errors are caught automatically
});
```

### Database Queries

```typescript
// ✅ Good: Always include orgId
const products = await Product.find({
  orgId: req.user.orgId,
  isActive: true,
});

// ✅ Good: Use lean() for read-only queries
const products = await Product.find({ orgId }).lean();

// ✅ Good: Limit results
const products = await Product.find({ orgId })
  .limit(50)
  .skip(0)
  .lean();

// ❌ Bad: No orgId filter (security risk!)
const products = await Product.find({ isActive: true });
```

---

## Adding New Endpoints

### Step 1: Create API Handler

```typescript
// api/example/endpoint.ts
import { VercelRequest, VercelResponse } from '@vercel/node';
import connectDB from '../../lib/mongodb';
import { asyncHandler, successResponse, errorResponse } from '../../lib/helpers';
import { cors, allowMethods, authenticate, getTenantFilter, AuthenticatedRequest } from '../../middleware/auth';

async function handler(req: AuthenticatedRequest, res: VercelResponse) {
  await connectDB();
  
  const tenantFilter = getTenantFilter(req);
  
  // Your logic here
  
  return successResponse(res, data);
}

export default cors(
  allowMethods(['GET', 'POST'])(
    authenticate(asyncHandler(handler))
  )
);
```

### Step 2: Add Business Logic (if complex)

```typescript
// services/exampleService.ts
export async function doSomething(orgId: string, data: any) {
  // Business logic here
  return result;
}
```

### Step 3: Update Documentation

Add endpoint to `API_DOCUMENTATION.md`

---

## Database Migrations

### Creating Indexes

Indexes are defined in models and created automatically when the model is used:

```typescript
// In model file
UserSchema.index({ orgId: 1, email: 1 }, { unique: true });
```

### Seeding Data

Create a seed script:

```typescript
// scripts/seed.ts
import connectDB from '../lib/mongodb';
import Organization from '../models/Organization';
import Settings from '../models/Settings';

async function seed() {
  await connectDB();
  
  // Create test organization
  const org = await Organization.create({
    name: 'Test Organization',
    domain: 'testorg',
    isActive: true,
  });
  
  // Create settings
  await Settings.create({
    orgId: org._id,
    baseCommissionPercentage: 10,
    // ... other settings
  });
  
  console.log('Seed completed');
  process.exit(0);
}

seed();
```

Run with:
```bash
npx ts-node scripts/seed.ts
```

---

## Debugging

### VS Code Debug Configuration

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug Vercel Dev",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "console": "integratedTerminal",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

### Console Logging

```typescript
// Development only
if (process.env.NODE_ENV === 'development') {
  console.log('Debug info:', data);
}

// Always log errors
console.error('Error:', error);
```

---

## Testing

### Manual Testing Checklist

Test each endpoint:
- [ ] `/api/auth/register` - Create organization
- [ ] `/api/auth/login` - Login user
- [ ] `/api/users/create` - Create consultant and customer
- [ ] `/api/products/create` - Create products
- [ ] `/api/purchases/create` - Create purchase
- [ ] `/api/commission/balance` - Check commission
- [ ] `/api/loyalty/balance` - Check loyalty points
- [ ] `/api/redemption/redeem` - Redeem points

### Unit Tests (Future Enhancement)

```typescript
// Example test structure
describe('Commission Service', () => {
  it('should calculate commission correctly', () => {
    const amount = calculateCommission(1000, consultant, products, settings);
    expect(amount).toBe(150);
  });
});
```

---

## Performance Optimization

### Database Query Optimization

```typescript
// ✅ Good: Use projection
const users = await User.find({ orgId })
  .select('firstName lastName email')
  .lean();

// ✅ Good: Use indexes
// Ensure compound indexes on frequently queried fields
// Already defined in models

// ✅ Good: Use aggregation for complex queries
const stats = await Purchase.aggregate([
  { $match: { orgId: new ObjectId(orgId) } },
  { $group: { _id: null, total: { $sum: '$total' } } }
]);
```

### Connection Pooling

Already optimized in `lib/mongodb.ts`:
- Singleton pattern
- Connection reuse across invocations
- Proper timeout settings

---

## Common Issues & Solutions

### Issue: MongoDB Connection Error

**Solution:**
```bash
# Check if MongoDB is running
mongosh

# Or check Atlas IP whitelist
# Add 0.0.0.0/0 for development
```

### Issue: JWT Token Invalid

**Solution:**
- Verify JWT_SECRET is set
- Check token expiration
- Ensure secret is consistent

### Issue: CORS Errors

**Solution:**
```typescript
// Update FRONTEND_URL in .env
FRONTEND_URL=http://localhost:3000

// Or allow all origins in development
const allowedOrigin = process.env.NODE_ENV === 'development' 
  ? '*' 
  : process.env.FRONTEND_URL;
```

### Issue: TypeScript Errors

**Solution:**
```bash
# Check types
npm run type-check

# Rebuild
npm run build
```

---

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-endpoint

# Make changes and commit
git add .
git commit -m "Add new endpoint for XYZ"

# Push to remote
git push origin feature/new-endpoint

# Create pull request
# Merge after review
```

---

## Code Review Checklist

Before submitting PR:
- [ ] TypeScript types are explicit
- [ ] Error handling is proper
- [ ] Tenant isolation is enforced (orgId filter)
- [ ] Input validation is present
- [ ] Business logic is in services (not controllers)
- [ ] API documentation is updated
- [ ] No sensitive data in logs
- [ ] No hardcoded values
- [ ] Functions are small and focused

---

## Resources

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Mongoose](https://mongoosejs.com/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

## Getting Help

1. Check API_DOCUMENTATION.md
2. Check DEPLOYMENT.md
3. Review code comments
4. Check MongoDB Atlas logs
5. Check Vercel function logs
6. Search GitHub issues

---

## Next Steps

1. Complete frontend integration
2. Add unit tests
3. Implement rate limiting
4. Add advanced analytics
5. Setup CI/CD pipeline
6. Add logging service
7. Implement webhooks
8. Add email notifications
