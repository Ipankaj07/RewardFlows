# RewardFlow — Frontend

Next.js 14 App Router frontend for the RewardFlow Commission & Loyalty Management System.

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Axios** (API client)
- **Lucide React** (icons)
- **React Hot Toast** (notifications)
- **PapaParse** (CSV import preview)
- **Recharts** (charts — extensible)

## Getting Started

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your backend API URL
npm run dev
```

The app runs on **http://localhost:3000** by default.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:3001/api` |

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (AuthProvider, Toaster)
│   ├── page.tsx                # Root redirect → /dashboard or /login
│   ├── login/page.tsx          # Login page
│   ├── register/page.tsx       # Registration page
│   └── dashboard/
│       ├── layout.tsx          # Sidebar + protected layout
│       ├── page.tsx            # Dashboard overview
│       ├── products/page.tsx   # Product catalog (CRUD + CSV import)
│       ├── purchases/page.tsx  # Purchase recording & history
│       ├── commission/page.tsx # Commission balance & transactions
│       ├── loyalty/page.tsx    # Loyalty points & history
│       ├── redemption/page.tsx # Redemption catalog & cash redeem
│       ├── users/page.tsx      # User management (Admin)
│       └── settings/page.tsx   # Organization settings (Admin)
├── components/
│   ├── EmptyState.tsx          # Empty data placeholder
│   ├── Modal.tsx               # Reusable modal dialog
│   ├── PageHeader.tsx          # Page title + action button
│   ├── Spinner.tsx             # Loading spinner
│   └── StatCard.tsx            # Dashboard stat card
├── context/
│   └── AuthContext.tsx          # Auth state + JWT cookie management
├── lib/
│   └── api.ts                  # Axios instance + all API calls
└── types/
    └── index.ts                # TypeScript interfaces + enums
```

## Pages & Features

| Page | Route | Roles | Features |
|------|-------|-------|----------|
| Login | `/login` | Public | Email/password auth |
| Register | `/register` | Public | Org + admin account creation |
| Dashboard | `/dashboard` | All | Stats overview, quick actions |
| Products | `/dashboard/products` | Admin, Consultant | List, create, search, CSV import |
| Purchases | `/dashboard/purchases` | All | List purchases; Admin/Consultant can record new |
| Commission | `/dashboard/commission` | Admin, Consultant | Balance, earned/paid stats, transaction history |
| Loyalty | `/dashboard/loyalty` | All | Points balance, earned/redeemed, history |
| Redemption | `/dashboard/redemption` | All | Catalog grid, item redeem, cash redeem |
| Users | `/dashboard/users` | Admin | User list, create user with role/level |
| Settings | `/dashboard/settings` | Admin | Commission %, multipliers, loyalty, payout config |

## Role-Based Access

The sidebar and page visibility adapt based on the authenticated user's role:

- **ADMIN** — Full access to all pages including Settings and Users
- **CONSULTANT** — Products, Purchases, Commission, Loyalty, Redemption
- **CUSTOMER** — Purchases (view only), Loyalty, Redemption
