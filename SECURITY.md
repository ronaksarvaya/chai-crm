# Chai CRM — Security Architecture

## 1. Tenant Isolation & RBAC
- **Server-Side Enforcement**: Every API route and Server Action calls `requireAuth()` / `requireVendorContext()` / `requireSuperAdmin()` before touching data. Frontend UI hiding is never relied upon for security.
- **Vendor Scoping**: Every tenant-owned table includes `vendorId`. All queries filter by the authenticated user's `vendorId` from the verified session.
- **PostgreSQL Row-Level Security (RLS)**: Defense-in-depth RLS policies are defined for tenant tables using `app.current_vendor_id` session variables when running on full PostgreSQL.
- **Super Admin Access**: Read-only by default on operational financial records; any state-changing super admin action (vendor approve/suspend, config change) is logged to `audit_logs` with actor, timestamp, IP, and reason.

## 2. Authentication & Sessions
- **Passwords**: Hashed with `bcryptjs` (cost factor 12).
- **Sessions**: Stored in `auth_sessions` table and referenced via an HTTP-only, `SameSite=Lax`, `Secure` (in production) signed JWT cookie (`jose` HS256).
- **Session Revocation**: Logout and role/suspension changes invalidate the server-side `auth_sessions` record.
- **Separate Attendance**: Login/logout timestamps are tracked on `auth_sessions` and never used to compute working hours; attendance uses explicit `attendance_shifts`.

## 3. Financial & Data Integrity
- **Server-Side Recalculation**: Client-submitted prices, totals, and balances are ignored; the server loads authoritative product prices and computes totals inside DB transactions.
- **Idempotency**: Sale creation and offline sync require a client-generated UUID `idempotencyKey`, enforced by a unique constraint `(vendorId, idempotencyKey)` to prevent duplicate charges/stock deductions.
- **Concurrency Control**: Concurrent Udhari credit requests lock the `customer_credit_accounts` row (`SELECT ... FOR UPDATE`) before validating limits.
- **Verification & Anti-Fraud**:
  - OTPs and confirmation tokens are cryptographically random (`crypto.randomBytes` / `crypto.randomInt`), stored as SHA-256 hashes, single-use, short-lived (10 minutes), and rate-limited (max 5 attempts).
  - OTPs are never written to application logs.
  - Customer self-service URLs use 128-bit+ random unguessable tokens, never sequential or phone-based IDs.
  - Employee-generated receipts are explicitly distinguished from customer-verified acknowledgements.

## 4. Privacy & Compliance (India DPDP Readiness)
- **Vendor Consent**: Registration requires explicit acceptance of the platform Privacy Policy, recording `vendorId`, `userId`, `policyVersion`, `policyReference`, `consentedAt`, and `status` in `privacy_consents`.
- **Employee & Customer Disclosures**: Dedicated privacy notices are presented during employee onboarding and customer self-service access.
- *Disclaimer*: Technical controls are designed to support applicable Indian data protection principles; formal legal compliance requires qualified legal review.
