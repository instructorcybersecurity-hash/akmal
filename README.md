# Happenings ERP Enterprise v2.0

> **Happenings Events Co. (Pvt) Ltd.** - Production-Ready Event Management & Enterprise Resource Planning (ERP) Platform.
> Built by Atmos Soft Sols Development Team.

---

## 🌟 Overview & Features

Happenings ERP is an end-to-end event management, CRM, sales booking, operations dispatch, inventory warehouse tracking, and financial accounting platform.

### Key Functional Modules
1. **Executive Dashboard**: Key metrics (revenue, active events, inventory usage), live calendar, low stock alerts.
2. **CRM Directory & Sales Pipeline**: Client profiles, lead tracking (New, Contacted, Negotiating, Won, Lost), lead-to-booking conversion.
3. **Sales & Bookings**: Booking lifecycle, dynamic custom forms, inventory reservation, automated quotation engine, invoice generation.
4. **Live Operations**: Event timelines, staff checklists, reference photos, real-time status monitoring.
5. **Warehouse Stock**: Real-time inventory levels, asset tracking, rental pricing, low stock alerts, damaged inventory tracking.
6. **Logistics & Dispatch**: Packing lists, load-in/out tracking, item return reconciliation.
7. **Vendor Management**: Sourced suppliers, purchase orders, vendor payout tracking.
8. **Human Resources**: Staff roster, role assignments, salary records, performance ratings.
9. **Financial Ledger**: Income and expense tracking, revenue analytics, auto-reconciliation.
10. **White-Label & Developer Studio**: Full white-labeling, custom field builders, dynamic PDF template editor, theme customizer.
11. **Security & RBAC**: Granular role-based access control (`DEVELOPER`, `SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`, `ACCOUNTANT`, `INVENTORY_MANAGER`, `STAFF`, `CLIENT`).

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm**: v9.0 or higher

### 1. Clone & Install Dependencies
```bash
# Clone repository or extract ZIP package
cd remix-happenings-co-erp

# Install dependencies
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Set your Supabase credentials in `.env`:
```env
PORT=3000
DEVELOPER_PASSWORD=Abbasi@53900
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Local Development Mode
Start the full-stack dev server (Express backend API + Vite HMR client):
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🗄️ Supabase Setup & Migration Guide

1. Create a new project in [Supabase Console](https://supabase.com).
2. Go to **SQL Editor** in your Supabase dashboard.
3. Open `supabase_schema.sql` from this repository.
4. Paste the entire content into the SQL Editor and click **Run**.
5. Copy your **Project URL** and **anon / public key** into your `.env` file (`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`).

The application automatically connects to Supabase when environment variables are detected, with client fallback to local database storage if credentials are not configured.

---

## 🛠️ Production Build & Deployment

### Build Command
Compile frontend assets with Vite and bundle the Node.js server with esbuild:
```bash
npm run build
```

This generates:
- `dist/index.html` + `dist/assets/*` (Static frontend assets)
- `dist/server.cjs` (Production Node server bundle)

### Run Production Server
```bash
npm start
```
The server serves static client assets and Express API endpoints on port `3000` (or `process.env.PORT`).

### Deployment Platforms
- **Hostinger / VPS**: Run with PM2 (`pm2 start dist/server.cjs --name "happenings-erp"`).
- **Vercel / Render / Railway**: Configure build command `npm run build` and start command `npm start`.

---

## 🔒 Default Access Credentials

| Role | Email | Default Password |
| :--- | :--- | :--- |
| **Developer** | `developer@happenings.pk` | `Abbasi@53900` |
| **Super Admin** | `sarah@happenings.co` | `password123` |
| **Event Manager** | `david@happenings.co` | `password123` |
| **Accountant** | `elena@happenings.co` | `password123` |
| **Inventory Manager**| `marcus@happenings.co` | `password123` |
| **Client Portal** | `jessica@gmail.com` | `password123` |

---

## ❓ Troubleshooting

1. **Port 3000 already in use**:
   Change `PORT=3001` in your `.env` file or environment.
2. **Supabase Connection Issues**:
   Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` start with `VITE_` so Vite injects them into the browser bundle.
3. **Build errors**:
   Run `npm run lint` (`npx tsc --noEmit`) to verify zero type errors before running `npm run build`.

---

## 📄 License & Credits

Developed with ❤️ by **Atmos Soft Sols Development Team** for **Happenings Events Co. (Pvt) Ltd.**
