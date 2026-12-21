# Chai CRM — API Reference

All API endpoints are served under `/api/*` with JSON request/response bodies, Zod validation, and server-side RBAC + tenant isolation.

## Authentication & Registration
- `POST /api/auth/register` — Register a new vendor + admin user + privacy consent.
- `POST /api/auth/login` — Authenticate user, create `auth_sessions` record, set HTTP-only session cookie.
- `POST /api/auth/logout` — Revoke current session and clear cookie.
- `GET /api/auth/me` — Return current user, vendor membership, employee profile, and permissions.

## Vendor & Employee Management
- `GET/POST /api/vendor/employees` — List or create employees for the vendor.
- `PATCH /api/vendor/employees/[id]` — Update employee status or Udhari permissions & credit limit.
- `GET/PATCH /api/vendor/settings` — Update vendor operational policies (Udhari approval mode, active shift requirement, verification PIN).

## Products & Recipes
- `GET/POST /api/products` — List or create products (`RAW_MATERIAL | SELLABLE | BOTH`).
- `PATCH /api/products/[id]` — Edit product, price, icon, unit, or active status (never deletes products with history).
- `GET/POST /api/products/[id]/recipe` — Get or create a new versioned recipe/BOM for a sellable product.

## Sales Engine
- `GET/POST /api/sales` — List sales (filtered by date, employee, product, method) or create an atomic sale with `idempotencyKey`, split payments, and automatic inventory/cash/udhari updates.
- `POST /api/sales/[id]/reverse` — Create an audited reversal transaction (restores inventory, reverses financial/udhari/cash entries).

## Inward & Inventory
- `GET/POST /api/suppliers` — List or create suppliers.
- `GET/POST /api/inward` — List or create stock receipts.
- `POST /api/inward/[id]/confirm` — Confirm a stock receipt and post `STOCK_RECEIPT` movements.
- `GET /api/inventory` — Current expected stock computed from `stock_movements`, plus recent movements.
- `POST /api/inventory/adjustments` — Record physical stock count reconciliation or spoilage/wastage.

## Udhari / Khata & Repayments
- `GET/POST /api/customers` — Search or create customers (phone numbers normalized).
- `POST /api/customers/import` — Bulk import contacts from Android Contact Picker or `.vcf` with deduplication.
- `GET/PATCH /api/customers/[id]` — Customer profile, Khata ledger, and balance reconciliation.
- `GET /api/udhari/chats` — WhatsApp-style customer conversation list sorted by recent activity + interface mode.
- `GET/POST /api/udhari/chat/[customerId]` — Chronological customer chat thread, daily/monthly summaries, and direct `UDHARI` / `PAYMENT` recording.
- `GET /api/udhari/chat/[customerId]/export` — Download WhatsApp-style `.txt` conversation backup.
- `GET /api/udhari/monthly` — SQL-aggregated monthly Khata statement (`?month=YYYY-MM`) with Opening/Udhari/Payments/Closing balances.
- `GET/POST /api/udhari/approvals` — List or approve/reject pending credit sales.
- `POST /api/repayments` — Collect repayment (Cash/UPI/Other) with FIFO/manual allocation and optional verification initiation.
- `POST /api/verifications/initiate` — Generate OTP, dynamic QR token, or vendor PIN verification challenge.
- `POST /api/verifications/confirm` — Verify OTP/QR token/PIN and mark payment as customer-acknowledged.

## Customer Self-Service & Disputes
- `GET /api/public/customer/[token]` — Token-gated customer balance, ledger, receipts, and dispute submission.
- `GET/POST /api/disputes` — List or resolve customer payment disputes (vendor) / submit dispute (customer).

## Cash Custody & Attendance
- `GET /api/cash/custody` — Employee/vendor expected cash custody balance and movements.
- `POST /api/cash/closings` — Declare shift closing physical cash and flag discrepancies.
- `GET/POST /api/cash/handovers` — Initiate cash handover or record receiver confirmation.
- `GET/POST /api/attendance/shifts` — Start shift, end shift, or manually close/correct shifts.

## Dashboards, Notifications, Sync & Super Admin
- `GET /api/dashboard/vendor` — Live vendor operational metrics.
- `GET /api/notifications` — List/mark read notifications.
- `POST /api/sync` — Batch idempotent offline event synchronization.
- `GET /api/admin/overview` — Platform-wide Super Admin analytics.
- `GET/POST/PATCH /api/admin/vendors` — List, create, or approve/suspend vendors (audited).
- `GET /api/admin/explorer` — Server-side paginated, filtered, sorted data explorer + CSV/XLSX export.
- `GET /api/admin/audit-logs` — View immutable platform audit logs.
