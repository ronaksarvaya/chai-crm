# Chai CRM — Database Architecture (PostgreSQL + Prisma)

## 1. Design Principles
- **Multi-Tenancy**: Every tenant-owned table has a `vendorId` foreign key referencing `vendors.id` and composite indexes starting with `vendorId`.
- **Money Precision**: All monetary amounts are stored in **paise** (`Int` for line items/unit prices, `Int` or `BigInt` for ledgers/totals). Never use floating-point numbers for money.
- **Quantity Precision**: Inventory quantities use `Decimal(14, 4)` to support fractional recipe consumption (e.g., `0.005` kg or `100` ml).
- **Immutable Ledgers**: `sales`, `sale_items`, `sale_payments`, `sale_reversals`, `stock_movements`, `credit_transactions`, `customer_payments`, `payment_allocations`, `cash_movements`, and `audit_logs` are append-only.

## 2. Entity Groups

### Identity & Access
- `users`: Platform users (Super Admin, Vendor Admin, Employee) with phone/email and `passwordHash`.
- `vendors`: Registered shops (`businessName`, `ownerName`, `phone`, `email`, `address`, `status`: `PENDING | ACTIVE | SUSPENDED`, `customerQrToken`, `udhariApprovalMode`, `requireActiveShiftForSales`).
- `vendor_memberships`: Links `users` to `vendors` with role (`VENDOR_ADMIN | EMPLOYEE`) and status.
- `employees`: Operational employee profile (`vendorId`, `userId`, `displayName`, `phone`, `pinCode`, `active`).
- `auth_sessions`: Server-side revocable sessions with `loginAt`, `logoutAt`, `expiresAt`.

### Products & Recipes
- `product_categories`: Vendor-scoped categories.
- `products`: Supports `RAW_MATERIAL`, `SELLABLE`, and `BOTH` (`ProductType`). Stores `sellingPricePaise`, `purchasePricePaise`, `unit`, `icon`, `active`.
- `product_recipes` & `recipe_versions` & `recipe_ingredients`: Versioned BOM recipes linking a sellable product to raw material ingredients with unit conversions.

### Inward & Inventory
- `suppliers`: Vendor-scoped suppliers (optional for unlisted receipts).
- `stock_receipts` & `stock_receipt_items`: Stock delivery records with `verificationStatus` (`DRAFT | CONFIRMED | REVERSED`). Only `CONFIRMED` receipts add `STOCK_RECEIPT` movements.
- `stock_movements`: Append-only inventory ledger (`OPENING_STOCK`, `STOCK_RECEIPT`, `SALE_CONSUMPTION`, `SPOILAGE`, `WASTAGE`, `PERSONAL_CONSUMPTION`, `STOCK_ADJUSTMENT`, `REVERSAL`, `INTERNAL_TRANSFER`).
- `stock_adjustments`: Physical stock reconciliation records (`expectedQty`, `actualQty`, `differenceQty`, `reason`).

### Sales
- `sales`: Individual sale transaction (`vendorId`, `employeeId`, `shiftId`, `idempotencyKey`, `totalPaise`, `status`: `COMPLETED | PENDING_APPROVAL | REVERSED | REJECTED`, `clientCreatedAt`, `serverCreatedAt`, `isOfflineSync`).
- `sale_items`: Historical snapshot (`productId`, `productNameSnapshot`, `unitPricePaise`, `quantity`, `lineTotalPaise`, `recipeVersionId`).
- `sale_payments`: Payment breakdown (`CASH`, `UPI`, `UDHARI`, `OTHER`) supporting split payments.
- `sale_reversals`: Preserves original sale, reason, requesting employee, approver, timestamp, and links to reversal movements.

### Udhari / Khata & Verification
- `customers`: Vendor-scoped customer profiles (`name`, `phone`, `address`, `creditLimitPaise`, `status`, `selfServiceToken`).
- `customer_credit_accounts`: Tracks `cachedBalancePaise` (reconcilable against `credit_transactions`) and locked with `FOR UPDATE` during credit issuance.
- `credit_permissions`: Per-employee Udhari permissions (`canRecordUdhari`, `canCreateCustomers`, `canCollectRepayments`, `canViewCustomerBalances`, `canEditCustomerDetails`, `canRequestCreditReversal`, `employeeCreditLimitType`, `employeeCreditLimitPaise`).
- `credit_transactions`: Append-only Khata ledger (`CREDIT_ISSUANCE`, `REPAYMENT`, `CREDIT_REVERSAL`, `REPAYMENT_REVERSAL`, `ADJUSTMENT`, `WRITE_OFF`).
- `credit_approvals`: Pending/approved/rejected credit sale approvals.
- `customer_payments`: Repayment records (`amountPaise`, `method`, `collectedByEmployeeId`, `verificationStatus`).
- `payment_allocations`: FIFO or manual allocation of `customer_payments` to `credit_transactions`.
- `payment_verifications`: OTP / QR / Link / Vendor-PIN verification metadata, hashed tokens, expiry, and attempt counters.
- `credit_disputes`: Customer-reported missing payments or disputed transactions.

### Attendance & Cash Custody
- `attendance_shifts`: Explicit `startAt`, `endAt`, `status` (`OPEN | CLOSED | AUTO_CLOSED | CORRECTED`), `deviceInfo`.
- `attendance_events`: Shift start, end, manual closure, and correction request events.
- `cash_accounts`: Per-employee (or vendor) cash custody account.
- `cash_movements`: Append-only cash custody ledger (`OPENING_FLOAT`, `CASH_SALE`, `CASH_REPAYMENT`, `OTHER_RECEIPT`, `APPROVED_EXPENSE`, `AUTHORISED_WITHDRAWAL`, `HANDOVER_OUT`, `HANDOVER_IN`).
- `cash_closings`: Shift closing declaration (`expectedPaise`, `declaredPaise`, `differencePaise`, `explanation`, `reviewStatus`).
- `cash_handovers` & `cash_handover_confirmations`: Transfers custody only upon receiver confirmation.

### Platform
- `privacy_consents`: Vendor/employee/customer privacy acknowledgements.
- `audit_logs`: Immutable platform & vendor audit trail.
- `sync_events`: Offline sync idempotency & conflict tracking.
- `notifications`: In-app notifications with channel abstraction for future WhatsApp.
