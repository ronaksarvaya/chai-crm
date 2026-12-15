# Chai CRM — System Architecture

## 1. Overview
Chai CRM is a multi-tenant, mobile-first, installable Progressive Web Application (PWA) for chai vendors, small retail shops, and similar businesses. It is built as a **modular monolith** using Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma ORM, and PostgreSQL.

**Core Principle:** Every sale, stock movement, credit transaction, repayment, attendance event, and cash movement has an immutable, traceable ledger record.

## 2. Logical Application Boundaries
The platform serves two logically separate frontend applications from a shared modular monolith backend and PostgreSQL database:

1. **Vendor Application (`app.chaicrm.in` / `/app/*`)**
   - **Vendor Admin**: Dashboard, Products & Recipes, Inward Stock Receipts, Inventory & Reconciliation, Customers & Udhari/Khata, Repayments & Verification, Cash Custody & Handovers, Attendance, Suppliers, Reports, Employee Permissions, Settings.
   - **Employee**: Ultra-simple touch-first Sales Terminal (`+1` one-tap & multi-item), Shift Start/End, Udhari (if permitted), Repayment Collection + Customer Verification, Cash Custody & Shift Closing, Attendance & Own Sales.
   - **Customer Self-Service (`/c/[token]`)**: Non-guessable, vendor-scoped QR/token access for viewing balance, receipts, and submitting payment disputes.

2. **Super Admin Application (`admin.chaicrm.in` / `/admin/*`)**
   - Platform Dashboard, Vendor Approval/Suspension, Employee Oversight, Global Sales/Inward/Inventory/Udhari/Cash/Attendance Analytics, Spreadsheet-like Data Explorer (server-side search, sort, filter, pagination, CSV/XLSX export), Audit Logs, Platform Configuration.

3. **Routing & Host Isolation**
   - `proxy.ts` / `middleware.ts` inspects the `Host` header: requests to `admin.*` rewrite/restrict to `/admin/*`; requests to `app.*` restrict to `/app/*`. In local development (`localhost`), both `/app` and `/admin` are accessible directly with strict server-side role enforcement.

## 3. Modular Monolith Structure (`src/`)
- `src/app/` — Next.js App Router pages, layouts, and API Route Handlers (`/api/*`).
- `src/lib/db.ts` — Prisma client + PostgreSQL connection pooling.
- `src/lib/auth.ts` — Session management (HTTP-only signed cookies via `jose`), password hashing (`bcryptjs`), server-side RBAC & tenant context helpers.
- `src/lib/services/` — Domain business logic modules:
  - `sales.service.ts` — Atomic sale creation, historical price snapshots, idempotency, recipe/direct stock consumption, reversal transactions.
  - `inventory.service.ts` — Append-only `stock_movements` ledger, recipe BOM expansion & unit conversion, physical stock reconciliation.
  - `inward.service.ts` — Suppliers, multi-item stock receipts, confirmation workflow.
  - `udhari.service.ts` — Customer Khata ledger, employee & customer credit limits (`SELECT ... FOR UPDATE`), approval workflow, FIFO/manual repayment allocation.
  - `verification.service.ts` — OTP, dynamic QR, secure receipt links, vendor PIN acknowledgement, customer disputes.
  - `cash.service.ts` — Employee cash custody ledger, shift closing declaration, cash handover confirmation.
  - `attendance.service.ts` — Explicit shift start/end, forgotten shift closure, correction requests.
  - `notifications.service.ts` — Internal notifications + WhatsApp abstraction layer.
  - `audit.service.ts` — Immutable audit log writer for sensitive & super-admin actions.
- `src/lib/offline/` — IndexedDB store, offline product catalog, UUID event queue, idempotent sync engine.
- `src/components/` — Reusable UI primitives, Lucide Icon Picker, Sales Terminal, Data Explorer (TanStack Table), Charts (Recharts).

## 4. Key Architectural Decisions
- **Money Representation**: Stored in integer **paise** (`Int` / `BigInt`) across all tables and APIs to eliminate floating-point rounding errors. Formatted as `₹` in the UI.
- **Inventory Quantities**: Stored as `Decimal(14, 4)` in base units (e.g., `ml`, `g`, `pcs`) with explicit unit conversion helpers.
- **Append-Only Ledgers**: Sales, stock movements, credit transactions, repayments, cash movements, and audit logs are never overwritten or physically deleted. Corrections use explicit reversal/adjustment records.
- **Database-Level Concurrency**: Credit limit checks, inventory deductions, and idempotent sale creation execute inside PostgreSQL `SERIALIZABLE` / `READ COMMITTED` transactions with row-level locks (`FOR UPDATE`) on `customer_credit_accounts` and `idempotency_keys`.
- **Development PostgreSQL**: Uses `@electric-sql/pglite-socket` in local dev/testing to run a real PostgreSQL wire-protocol server without Docker, while keeping `prisma/schema.prisma` 100% standard `postgresql` for production.
