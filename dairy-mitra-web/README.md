# DairyMitra — Web Application

React 18 + Vite web panel for the **DairyMitra** dairy management platform.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI | React 18 + Tailwind CSS |
| Routing | React Router v6 |
| HTTP | Axios with JWT interceptors |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Notifications | React Toastify |
| Build | Vite 5 with code splitting |

---

## Roles & Access

| Role | Access | Default Route |
|---|---|---|
| `ADMIN` | Companies, Dairies, Rate Charts, Users | `/admin/dashboard` |
| `DAIRY_OWNER` | Farmers, Milk Entry, Reports, Payments | `/dairy/dashboard` |
| `FARMER` | Milk History, Payments, Profile | `/farmer/dashboard` |

JWT is stored in `localStorage` under key `dm_token`. On 401, the user is automatically redirected to `/login`.

---

## Project Structure

```
src/
  api/          — axios client + all service calls
  contexts/     — AuthContext (user, token, login, logout)
  layouts/      — DashboardLayout (sidebar + header), AuthLayout
  components/
    ui/         — Modal, StatCard, DataTable, PageHeader, etc.
    forms/      — FormField, SelectField
  pages/
    auth/       — Login, RegisterOwner, RegisterFarmer
    admin/      — Dashboard, Companies, Dairies, RateCharts, Users, Profile
    dairy/      — Dashboard, Farmers, MilkEntry, Reports, Payments, Profile
    farmer/     — Dashboard, History, Payments, Profile
  routes/       — AppRouter with ProtectedRoute
  utils/        — helpers (formatCurrency, calcMilkAmount, etc.)
```

---

## Setup & Run

### 1. Prerequisites
- Node.js 18+
- npm 9+

### 2. Install
```bash
git clone <repo>
cd dairy-mitra-web
npm install
```

### 3. Configure Environment
```bash
# .env (development)
VITE_API_BASE_URL=http://localhost:8080

# .env.production
VITE_API_BASE_URL=https://your-backend-host:8080
```

### 4. Run Dev Server
```bash
npm run dev
# → http://localhost:5173
```

### 5. Build for Production
```bash
npm run build
# Output: dist/
```

### 6. Preview Production Build
```bash
npm run preview
```

---

## Backend API Contract

The app talks to a Spring Boot backend at `VITE_API_BASE_URL`.

### Key Endpoints Used

```
POST   /api/auth/login
POST   /api/auth/register-owner
POST   /api/auth/register-farmer

GET    /api/companies
GET    /api/companies/:id/dairies

GET    /api/admin/dashboard
POST   /api/admin/companies
GET    /api/admin/dairies
POST   /api/admin/rate-charts
GET    /api/admin/users

GET    /api/dairy-owner/my-dairy
GET    /api/dairy-owner/farmers
POST   /api/dairy-owner/farmers
GET    /api/suppliers/by-code/:code
POST   /api/milk-collections
GET    /api/milk-collections
GET    /api/dairy-owner/reports/daily?date=
GET    /api/dairy-owner/reports/monthly?month=
POST   /api/dairy-owner/payments/generate
GET    /api/dairy-owner/payments
PUT    /api/dairy-owner/payments/:id/mark-paid

GET    /api/farmer/dashboard
GET    /api/farmer/milk-history
GET    /api/farmer/payments
GET    /api/farmer/profile

GET    /api/rate-charts/active?companyId=&cattleType=
```

---

## Key Features

### Milk Entry (Dairy Owner)
- Supplier Code lookup with Enter key support
- Auto-fetches active rate chart on cattle type selection
- Live calculation: Fat kg, SNF kg, Amount preview
- Quality warnings (low SNF, high water) shown inline
- After submit — form resets and cursor returns to Supplier Code
- Right panel shows live today's entries with running totals

### Rate Charts (Admin)
- Separate tabs for COW / BUFFALO
- Creating a new rate auto-deactivates the previous one
- Full history table with date ranges

### Reports (Dairy Owner)
- Daily: per-entry breakdown with Cow/Buffalo chart
- Monthly: per-farmer summary
- CSV export (client-side)

---

## Cross-Platform Integration

This web app is designed to work alongside the Flutter mobile app (same backend):

- Dairy owner creates farmer on web → farmer logs in on mobile with same supplier code
- Milk entered on mobile → immediately visible in web reports
- Admin sets rate chart on web → next mobile milk entry uses updated rate

---

## Deployment Notes

- Set `VITE_API_BASE_URL` in `.env.production`
- `npm run build` produces a static `dist/` folder
- Serve via Nginx, Vercel, Netlify, or any static host
- Ensure CORS is enabled on the Spring Boot backend for your frontend domain
