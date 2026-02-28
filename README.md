# RewardFlow - Commission & Loyalty Management System

A production-ready, multi-tenant SaaS platform for managing commissions and loyalty programs built with Next.js, Express.js, and MongoDB.

---

## 🎯 Overview

**RewardFlow** enables organizations to:
- Track sales and purchases with invoice generation
- Calculate commissions automatically with multi-level hierarchy
- Reward customers with loyalty points
- Manage consultant payouts
- Redeem points for rewards
- Configure business rules dynamically
- Support multiple currencies (INR, USD, GBP, EUR)

---

## ✨ Key Features

### ✅ Multi-Tenant Architecture
- Complete data isolation per organization
- Secure tenant filtering on every query
- Zero cross-organization data access
- Scales to 10,000+ organizations

### ✅ Commission Engine
- Multi-level calculation hierarchy
- Consultant-level overrides
- Product-specific commission rates
- Level-based multipliers (Bronze, Silver, Gold, Platinum)
- Automatic calculation on purchase

### ✅ Loyalty Program
- Configurable points per purchase
- Product-specific point overrides
- Cash conversion
- Catalog item redemption
- Full transaction history

### ✅ User Management
- Role-based access control (ADMIN, CONSULTANT, CUSTOMER)
- Mobile-first authentication (mobile number as primary identifier)
- Email as optional secondary contact
- User status management (active/inactive)

### ✅ Invoice System
- Professional invoice generation with PDF export
- Organization branding and details
- GST/Tax support
- Print-friendly layout
- Mobile and email contact display

### ✅ Dashboard & Analytics (Admin Only)
- Revenue tracking
- Commission summaries
- Loyalty points overview
- Recent activity monitoring
- Interactive charts

### ✅ Production-Ready
- JWT authentication with bcrypt
- Role-based access control
- Comprehensive error handling
- Input validation with Zod schemas
- Multi-currency support

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 14+)                    │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  • App Router with TypeScript                            │    │
│  │  • Tailwind CSS for styling                              │    │
│  │  • React Context for state management                    │    │
│  │  • Recharts for data visualization                       │    │
│  │  • Mobile-responsive design                              │    │
│  └─────────────────────────────────────────────────────────┘    │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/REST API
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express.js)                        │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  • TypeScript with strict type checking                  │    │
│  │  • Express middleware (auth, validation, error handling) │    │
│  │  • JWT authentication with httpOnly cookies              │    │
│  │  • Zod schema validation                                 │    │
│  │  • Role-based access control                             │    │
│  └─────────────────────────────────────────────────────────┘    │
└────────────────────────────┬────────────────────────────────────┘
                             │ Mongoose ODM
                             ↓
┌─────────────────────────────────────────────────────────────────┐
│                      DATABASE (MongoDB)                          │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  • Multi-tenant data isolation                           │    │
│  │  • Compound indexes for performance                      │    │
│  │  • Ledger-based transaction tracking                     │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

**Detailed Architecture:** See [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📁 Project Structure

```
RewardFlow/
├── backend/                        # Backend API (Express.js + TypeScript)
│   ├── src/
│   │   ├── config/                # Database configuration
│   │   │   └── database.ts        # MongoDB connection
│   │   ├── controllers/           # Route handlers
│   │   │   ├── auth.controller.ts
│   │   │   ├── commission.controller.ts
│   │   │   ├── dashboard.controller.ts
│   │   │   ├── loyalty.controller.ts
│   │   │   ├── products.controller.ts
│   │   │   ├── purchases.controller.ts
│   │   │   ├── redemption.controller.ts
│   │   │   ├── settings.controller.ts
│   │   │   └── users.controller.ts
│   │   ├── middleware/            # Express middleware
│   │   │   └── index.ts           # Auth, validation, error handling
│   │   ├── models/                # Mongoose schemas
│   │   │   ├── Organization.ts
│   │   │   ├── User.ts            # Mobile-first user model
│   │   │   ├── Product.ts
│   │   │   ├── Purchase.ts
│   │   │   ├── CommissionTransaction.ts
│   │   │   ├── LoyaltyTransaction.ts
│   │   │   ├── RedemptionCatalog.ts
│   │   │   ├── RedemptionTransaction.ts
│   │   │   ├── PayoutRequest.ts
│   │   │   └── Settings.ts
│   │   ├── routes/                # API route definitions
│   │   │   ├── auth.routes.ts
│   │   │   ├── commission.routes.ts
│   │   │   ├── dashboard.routes.ts
│   │   │   ├── loyalty.routes.ts
│   │   │   ├── products.routes.ts
│   │   │   ├── purchases.routes.ts
│   │   │   ├── redemption.routes.ts
│   │   │   ├── settings.routes.ts
│   │   │   └── users.routes.ts
│   │   ├── services/              # Business logic
│   │   │   ├── purchase.service.ts
│   │   │   ├── redemption.service.ts
│   │   │   └── payout.service.ts
│   │   ├── types/                 # TypeScript types
│   │   ├── utils/                 # Utility functions
│   │   ├── validators/            # Zod validation schemas
│   │   ├── app.ts                 # Express app setup
│   │   └── server.ts              # Server entry point
│   └── package.json
│
├── frontend/                       # Frontend (Next.js 14+ App Router)
│   ├── src/
│   │   ├── app/                   # Next.js App Router pages
│   │   │   ├── login/             # Login page (mobile/email)
│   │   │   ├── register/          # Registration page
│   │   │   └── dashboard/         # Protected dashboard
│   │   │       ├── page.tsx       # Dashboard home (Admin only)
│   │   │       ├── users/         # User management
│   │   │       ├── products/      # Product management
│   │   │       ├── purchases/     # Purchase management
│   │   │       ├── commission/    # Commission tracking
│   │   │       ├── loyalty/       # Loyalty points
│   │   │       ├── redemption/    # Redemption catalog
│   │   │       └── settings/      # Organization settings
│   │   ├── components/            # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Charts.tsx         # Recharts visualizations
│   │   │   ├── CurrencyIcon.tsx   # Dynamic currency icons
│   │   │   ├── EmptyState.tsx
│   │   │   ├── Invoice.tsx        # Invoice generation & PDF
│   │   │   ├── Modal.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   └── StatCard.tsx
│   │   ├── context/               # React Context providers
│   │   │   └── AuthContext.tsx    # Authentication state
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── lib/                   # Utilities and API client
│   │   │   ├── api/               # API service functions
│   │   │   ├── constants.ts
│   │   │   └── utils.ts
│   │   └── types/                 # TypeScript types
│   └── package.json
│
├── ARCHITECTURE.md                 # Detailed system architecture
├── IMPLEMENTATION_SUMMARY.md       # Implementation details
└── README.md                       # This file
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-repo/rewardflow.git
   cd rewardflow
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure Environment Variables**

   Backend (`backend/.env`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/rewardflow
   JWT_SECRET=your-super-secret-jwt-key
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

   Frontend (`frontend/.env.local`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

5. **Start Development Servers**

   Backend:
   ```bash
   cd backend
   npm run dev
   ```

   Frontend:
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

---

## 📱 Authentication

RewardFlow uses a **mobile-first authentication** approach:

- **Mobile Number**: Primary identifier (required)
- **Email**: Optional secondary contact
- **Password**: Required for all users

### Login Options
Users can log in using either:
1. Mobile number + Password
2. Email + Password (if email was provided during registration)

### User Roles
| Role | Dashboard Stats | User Management | Product Management | Purchases | Commission | Loyalty |
|------|-----------------|-----------------|-------------------|-----------|------------|---------|
| ADMIN | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| CONSULTANT | ❌ | ❌ | View Only | ✅ | Own Only | ❌ |
| CUSTOMER | ❌ | ❌ | View Only | View Own | ❌ | Own Only |

---

## 💱 Multi-Currency Support

RewardFlow supports multiple currencies with dynamic symbol display:

| Currency | Code | Symbol | Locale |
|----------|------|--------|--------|
| Indian Rupee | INR | ₹ | en-IN |
| US Dollar | USD | $ | en-US |
| British Pound | GBP | £ | en-GB |
| Euro | EUR | € | de-DE |

The default currency is **INR** and can be changed in organization settings.

---

## 🧾 Invoice Features

- **Professional Layout**: Clean, modern invoice design
- **Organization Details**: Name, address, phone, email, GST
- **Customer Info**: Name, mobile number, email (if available)
- **Consultant Info**: Name, mobile, email (if available)
- **Line Items**: Product details with quantity and pricing
- **Loyalty Points**: Earned points displayed on invoice
- **Export Options**: Print and Download as PDF
- **Mobile Responsive**: Works on all devices

---

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register organization + admin | Public |
| POST | `/api/auth/login` | Login with mobile/email | Public |
| POST | `/api/auth/logout` | Logout user | Authenticated |
| GET | `/api/auth/me` | Get current user | Authenticated |

### Dashboard
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/dashboard/stats` | Get dashboard statistics | Admin Only |

### Users
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users` | List users | Admin |
| POST | `/api/users` | Create user | Admin |
| GET | `/api/users/:id` | Get user by ID | Admin |
| PUT | `/api/users/:id` | Update user | Admin |
| DELETE | `/api/users/:id` | Deactivate user | Admin |

### Products
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/products` | List products | Authenticated |
| POST | `/api/products` | Create product | Admin |
| GET | `/api/products/:id` | Get product | Authenticated |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/products/import` | Bulk CSV import | Admin |

### Purchases
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/purchases` | List purchases | Authenticated |
| POST | `/api/purchases` | Create purchase | Admin, Consultant |
| GET | `/api/purchases/:id` | Get purchase | Authenticated |

### Commission
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/commission/balance` | Get commission balance | Consultant |
| GET | `/api/commission/transactions` | Get transactions | Consultant |

### Loyalty
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/loyalty/balance` | Get loyalty balance | Customer |
| GET | `/api/loyalty/transactions` | Get transactions | Customer |

### Redemption
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/redemption/catalog` | List catalog items | Authenticated |
| POST | `/api/redemption/redeem` | Redeem points | Customer |

### Settings
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/settings` | Get organization settings | Authenticated |
| PUT | `/api/settings` | Update settings | Admin |

---

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **httpOnly Cookies**: Protection against XSS attacks
- **Password Hashing**: bcrypt with 10 rounds
- **Role-Based Access Control**: Fine-grained permissions
- **Multi-Tenant Isolation**: Automatic orgId filtering
- **Input Validation**: Zod schema validation on all inputs
- **CORS Configuration**: Secure cross-origin requests

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 14+** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **React Hot Toast** - Notifications
- **jsPDF + html2canvas** - PDF generation

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MongoDB + Mongoose** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Zod** - Schema validation
- **cookie-parser** - Cookie handling

---

## 📄 License

MIT License - See LICENSE file for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📞 Support

For support, please open an issue in the GitHub repository.
