# RewardFlow Backend API Documentation

## Base URL
```
Production: https://your-app.vercel.app/api
Development: http://localhost:3000/api
```

## Authentication

All protected endpoints require authentication via:
1. **Bearer Token** in Authorization header
2. **Cookie** (automatic for browser requests)

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## API Endpoints

### 🔐 Authentication

#### Register Organization
Create a new organization with admin user.

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "organizationName": "Acme Corp",
  "domain": "acmecorp",
  "email": "admin@acmecorp.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "admin@acmecorp.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "orgId": "507f1f77bcf86cd799439012",
      "organizationName": "Acme Corp"
    }
  },
  "message": "Registration successful"
}
```

---

#### Login
Authenticate existing user.

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "admin@acmecorp.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "email": "admin@acmecorp.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "orgId": "507f1f77bcf86cd799439012",
      "organizationName": "Acme Corp"
    }
  },
  "message": "Login successful"
}
```

---

#### Logout
Clear authentication cookie.

```http
POST /api/auth/logout
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

### 👥 Users

#### Create User
Create a new user in the organization (Admin only).

```http
POST /api/users/create
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "email": "consultant@acmecorp.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "CONSULTANT",
  "phone": "+1234567890",
  "consultantLevel": "gold",
  "commissionOverride": 20
}
```

**Roles:** `ADMIN`, `CONSULTANT`, `CUSTOMER`

**Consultant Levels:** `bronze`, `silver`, `gold`, `platinum`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439013",
    "email": "consultant@acmecorp.com",
    "firstName": "Jane",
    "lastName": "Smith",
    "role": "CONSULTANT",
    "consultantLevel": "gold",
    "commissionOverride": 20,
    "isActive": true
  },
  "message": "User created successfully"
}
```

---

#### List Users
Get all users in the organization.

```http
GET /api/users/list
Authorization: Bearer {token}
```

**Query Parameters:**
- `role` (optional): Filter by role (`ADMIN`, `CONSULTANT`, `CUSTOMER`)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "email": "admin@acmecorp.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "isActive": true
    },
    {
      "id": "507f1f77bcf86cd799439013",
      "email": "consultant@acmecorp.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "role": "CONSULTANT",
      "consultantLevel": "gold",
      "isActive": true
    }
  ]
}
```

---

### 📦 Products

#### Create Product
Create a new product (Admin only).

```http
POST /api/products/create
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "Premium Widget",
  "sku": "WIDGET-001",
  "description": "High-quality widget for professionals",
  "price": 99.99,
  "commissionPercentage": 15,
  "loyaltyPointsOverride": 100,
  "category": "Electronics"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439014",
    "name": "Premium Widget",
    "sku": "WIDGET-001",
    "price": 99.99,
    "commissionPercentage": 15,
    "isActive": true
  },
  "message": "Product created successfully"
}
```

---

#### List Products
Get all products in the organization.

```http
GET /api/products/list
Authorization: Bearer {token}
```

**Query Parameters:**
- `category` (optional): Filter by category
- `isActive` (optional): Filter by active status (`true`/`false`)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439014",
      "name": "Premium Widget",
      "sku": "WIDGET-001",
      "price": 99.99,
      "commissionPercentage": 15,
      "category": "Electronics",
      "isActive": true
    }
  ]
}
```

---

#### Import Products (CSV)
Bulk import products from CSV (Admin only).

```http
POST /api/products/import
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "csvData": "name,sku,description,price,commissionPercentage,loyaltyPointsOverride,category\n\"Product 1\",\"SKU001\",\"Description\",49.99,10,50,\"Category A\"\n\"Product 2\",\"SKU002\",\"Description\",79.99,15,75,\"Category B\""
}
```

**CSV Format:**
```csv
name,sku,description,price,commissionPercentage,loyaltyPointsOverride,category
"Product 1","SKU001","Description",49.99,10,50,"Category A"
"Product 2","SKU002","Description",79.99,15,75,"Category B"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total": 2,
      "success": 2,
      "failed": 0,
      "inserted": 2
    },
    "results": [
      {
        "success": true,
        "row": 2,
        "sku": "SKU001",
        "name": "Product 1"
      },
      {
        "success": true,
        "row": 3,
        "sku": "SKU002",
        "name": "Product 2"
      }
    ]
  },
  "message": "Import completed: 2 products added, 0 failed"
}
```

---

### 🛒 Purchases

#### Create Purchase
Create a new purchase with automatic commission and loyalty calculation.

```http
POST /api/purchases/create
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "customerId": "507f1f77bcf86cd799439015",
  "consultantId": "507f1f77bcf86cd799439013",
  "items": [
    {
      "productId": "507f1f77bcf86cd799439014",
      "quantity": 2
    },
    {
      "productId": "507f1f77bcf86cd799439016",
      "quantity": 1
    }
  ],
  "tax": 15.50,
  "discount": 10.00,
  "notes": "Customer requested express shipping",
  "idempotencyKey": "purchase-2024-001"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "purchase": {
      "id": "507f1f77bcf86cd799439017",
      "invoiceNumber": "INV-001000",
      "customerId": "507f1f77bcf86cd799439015",
      "consultantId": "507f1f77bcf86cd799439013",
      "items": [
        {
          "productId": "507f1f77bcf86cd799439014",
          "productName": "Premium Widget",
          "quantity": 2,
          "unitPrice": 99.99,
          "subtotal": 199.98
        }
      ],
      "subtotal": 199.98,
      "tax": 15.50,
      "discount": 10.00,
      "total": 205.48,
      "commissionAmount": 30.82,
      "loyaltyPointsEarned": 20,
      "status": "COMPLETED",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    "commission": {
      "amount": 30.82,
      "balanceAfter": 530.82
    },
    "loyalty": {
      "points": 20,
      "balanceAfter": 120
    }
  },
  "message": "Purchase created successfully"
}
```

---

#### List Purchases
Get purchases with optional filters.

```http
GET /api/purchases/list
Authorization: Bearer {token}
```

**Query Parameters:**
- `consultantId` (optional): Filter by consultant
- `customerId` (optional): Filter by customer
- `status` (optional): Filter by status
- `limit` (optional, default: 50): Number of results
- `skip` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "purchases": [
      {
        "id": "507f1f77bcf86cd799439017",
        "invoiceNumber": "INV-001000",
        "total": 205.48,
        "status": "COMPLETED",
        "createdAt": "2024-01-15T10:30:00.000Z"
      }
    ],
    "total": 1,
    "hasMore": false
  }
}
```

---

### 💰 Commission

#### Get Commission Balance
Get consultant's commission balance and transactions.

```http
GET /api/commission/balance
Authorization: Bearer {token}
```

**Query Parameters:**
- `consultantId` (optional): Consultant ID (defaults to current user if consultant)
- `limit` (optional, default: 20): Number of transactions
- `skip` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 530.82,
    "transactions": [
      {
        "id": "507f1f77bcf86cd799439018",
        "type": "EARNED",
        "amount": 30.82,
        "description": "Commission from purchase INV-001000",
        "balanceAfter": 530.82,
        "createdAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "id": "507f1f77bcf86cd799439019",
        "type": "PAID_OUT",
        "amount": -500.00,
        "description": "Payout via BANK_TRANSFER",
        "balanceAfter": 500.00,
        "createdAt": "2024-01-10T14:20:00.000Z"
      }
    ],
    "total": 2,
    "hasMore": false
  }
}
```

---

### 🎁 Loyalty

#### Get Loyalty Balance
Get customer's loyalty points balance and transactions.

```http
GET /api/loyalty/balance
Authorization: Bearer {token}
```

**Query Parameters:**
- `customerId` (optional): Customer ID (defaults to current user if customer)
- `limit` (optional, default: 20): Number of transactions
- `skip` (optional, default: 0): Pagination offset

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 120,
    "transactions": [
      {
        "id": "507f1f77bcf86cd79943901a",
        "type": "EARNED",
        "points": 20,
        "description": "Points earned from purchase INV-001000",
        "balanceAfter": 120,
        "createdAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "id": "507f1f77bcf86cd79943901b",
        "type": "REDEEMED",
        "points": -50,
        "description": "Redeemed: $5 Cash",
        "balanceAfter": 100,
        "createdAt": "2024-01-12T09:15:00.000Z"
      }
    ],
    "total": 2,
    "hasMore": false
  }
}
```

---

### 🎯 Redemption

#### Get Redemption Catalog
Get available redemption items.

```http
GET /api/redemption/catalog
Authorization: Bearer {token}
```

**Query Parameters:**
- `isActive` (optional, default: true): Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd79943901c",
      "name": "$10 Cash",
      "description": "Redeem points for $10 cash",
      "type": "CASH",
      "pointsRequired": 1000,
      "cashValue": 10.00,
      "isActive": true
    },
    {
      "id": "507f1f77bcf86cd79943901d",
      "name": "Premium T-Shirt",
      "description": "Branded company t-shirt",
      "type": "PRODUCT",
      "pointsRequired": 500,
      "stock": 25,
      "isActive": true
    }
  ]
}
```

---

#### Redeem Points
Redeem loyalty points for catalog items or cash.

```http
POST /api/redemption/redeem
Authorization: Bearer {token}
```

**Redeem Catalog Item:**
```json
{
  "type": "catalog",
  "catalogItemId": "507f1f77bcf86cd79943901d",
  "customerId": "507f1f77bcf86cd799439015",
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

**Redeem for Cash:**
```json
{
  "type": "cash",
  "points": 1000,
  "customerId": "507f1f77bcf86cd799439015"
}
```

**Response (Catalog):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd79943901e",
    "catalogItemName": "Premium T-Shirt",
    "pointsDeducted": 500,
    "status": "PENDING"
  },
  "message": "Redemption successful"
}
```

**Response (Cash):**
```json
{
  "success": true,
  "data": {
    "pointsRedeemed": 1000,
    "cashValue": 10.00
  },
  "message": "Cash redemption successful"
}
```

---

### ⚙️ Settings

#### Get Settings
Get organization settings.

```http
GET /api/settings
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd79943901f",
    "orgId": "507f1f77bcf86cd799439012",
    "baseCommissionPercentage": 10,
    "consultantLevelMultipliers": {
      "bronze": 1.0,
      "silver": 1.2,
      "gold": 1.5,
      "platinum": 2.0
    },
    "rewardProgramEnabled": true,
    "pointsPer100": 10,
    "cashConversionRate": 0.01,
    "defaultTaxRate": 0,
    "invoicePrefix": "INV",
    "nextInvoiceNumber": 1001,
    "minimumPayoutAmount": 50,
    "payoutProcessingDays": 7
  }
}
```

---

#### Update Settings
Update organization settings (Admin only).

```http
PUT /api/settings/update
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "baseCommissionPercentage": 12,
  "consultantLevelMultipliers": {
    "gold": 1.8
  },
  "pointsPer100": 15,
  "minimumPayoutAmount": 100
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd79943901f",
    "baseCommissionPercentage": 12,
    "consultantLevelMultipliers": {
      "bronze": 1.0,
      "silver": 1.2,
      "gold": 1.8,
      "platinum": 2.0
    },
    "pointsPer100": 15,
    "minimumPayoutAmount": 100
  },
  "message": "Settings updated successfully"
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message describing what went wrong"
}
```

**Common HTTP Status Codes:**
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation error)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found
- `409`: Conflict (duplicate entry)
- `500`: Internal Server Error

---

## Commission Calculation Logic

### Hierarchy (Priority Order):
1. **Consultant Override**: If consultant has `commissionOverride` set
2. **Product Commission**: If product has `commissionPercentage` set
3. **Level Multiplier**: `baseCommission × consultantLevelMultiplier`
4. **Base Commission**: Organization's `baseCommissionPercentage`

### Example Calculation:

**Scenario:**
- Purchase Total: $1,000
- Base Commission: 10%
- Consultant Level: Gold (1.5x multiplier)
- No overrides

**Calculation:**
```
Commission = $1,000 × 10% × 1.5 = $150
```

---

## Loyalty Points Calculation

**Formula:**
```
Points = (purchaseTotal / 100) × pointsPer100
```

**Example:**
- Purchase: $250
- Points per $100: 10
- Result: 25 points

---

## Multi-Tenant Security

Every API request is automatically filtered by `orgId`:
- JWT contains the user's organization ID
- All database queries include `orgId` filter
- Cross-organization access is impossible
- No user can see data from other organizations

---

## Rate Limiting

Consider implementing rate limiting for production:
- 100 requests per minute per IP
- 1,000 requests per hour per organization
- Use Vercel Edge Config or Redis for distributed rate limiting

---

## Testing

Use tools like Postman, Insomnia, or cURL:

```bash
# Login
curl -X POST https://your-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Create Purchase
curl -X POST https://your-app.vercel.app/api/purchases/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"customerId":"...","consultantId":"...","items":[...]}'
```

---

## Support

For technical issues or questions, refer to the main README.md or contact your system administrator.
