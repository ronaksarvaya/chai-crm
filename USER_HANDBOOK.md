# Chai CRM — User Handbook

*Continuously updated with every module.*

## 1. Getting Started (Vendor Onboarding & Sign In)
- New vendor shops are created by the platform Super Admin in **Vendors** (`/admin/vendors`).
- Log in at `/login` with your registered phone/email and password to access your shop (`/app`).

## 2. Employee Sales Terminal (`/app`)
- **Start Shift**: Tap **Start Shift** at the top of the terminal before recording sales (required if enabled in Settings).
- **One-Tap +1 Sale**: Tap **+1 Cash** on any product card to immediately record a 1-unit cash sale, deduct recipe/direct stock, and update your cash custody.
- **Multi-Item / UPI / Udhari / Split Orders**: Tap **+** on product cards to add them to the Order Cart, choose `CASH`, `UPI`, `UDHARI`, or `SPLIT`, select a customer if Udhari is used, and tap **Complete Sale**.
- **Reversals**: Employees cannot delete historical sales. Vendor Admins can reverse a completed sale in **Sales & Reversals** (`/app/sales`) with a mandatory reason; inventory, Udhari, and cash custody are automatically restored.

## 3. Products & Configurable Recipes (`/app/products`)
- Create products classified as `SELLABLE`, `RAW_MATERIAL`, or `BOTH`.
- Pick a Lucide icon using the built-in Icon Picker.
- Click **Configure Recipe** on any sellable product (e.g. Cutting Chai) to link raw materials (e.g., `100 ml` Milk, `5 g` Tea Powder, `10 g` Sugar). Each save publishes a new recipe version so historical sales retain their exact BOM.

## 4. Inward Stock Receipts & Inventory Reconciliation (`/app/inward`, `/app/inventory`)
- Add suppliers or use unlisted suppliers when recording deliveries.
- Only **Confirmed** receipts increase available stock.
- View expected stock calculated from the append-only `stock_movements` ledger, and enter physical counts in **Inventory Ledger** to log discrepancies with a reason.

## 5. Udhari (WhatsApp-Style Chat & Classic Khata) (`/app/udhari`)
- **Super Admin Interface Selector**: Super Admins can switch any vendor (and its employees) between **WhatsApp Chat** and **Classic Ledger** in `/admin/vendors`.
- **WhatsApp-Style Chat (`/app/udhari` & `/app/udhari/[customerId]`)**:
  - Customers appear as conversations sorted by recent activity with due badges.
  - Tap **Add / Import Contacts** to import selected contacts via Android **Phone Contacts** picker, upload a `.vcf` file, or add manually (duplicates prevented by normalized phone number).
  - Inside a customer chat, enter `₹` amount + optional note (e.g. `"2 chai"`), then tap **Give Udhari** or **Got Payment** (`Cash`/`UPI`).
  - Tap **Auto-Save .txt Folder** (Chrome/Android) or **Download `.txt`** in any chat to save a readable WhatsApp-style transcript (`/Udhari/<Vendor_Name>/Customers/<Name>_<Phone>.txt`).
  - Open the **Monthly Khata** tab for automatic Opening Balance, Udhari, Payments, and Closing Balance totals per month.
- **Permissions & Approvals**: New employees start with all Udhari permissions **OFF**. Vendor Admins configure permissions and per-employee credit caps (`₹50`, `₹100`, `₹200`, `₹500`, `₹1,000`, `Custom`, or `N/A`) in **Employees** (`/app/employees`).

## 6. Customer Self-Service & Disputes (`/c/[token]`)
- Share the customer's unique self-service link from **Udhari / Khata**.
- Customers can view their current balance, payment receipts (with verification status), and submit a **Report Missing Payment / Dispute** directly to the shop owner.

## 7. Cash Custody, Shift Closing & Handovers (`/app/cash`)
- Tracks physical cash held by each employee separately from business revenue.
- At shift end, enter **Declare Physical Cash**; any difference flags a discrepancy for Vendor Admin review.
- Initiate **Cash Handover** to transfer cash to the owner/manager; custody only transfers once the receiver clicks **Confirm Receipt**.

## 8. Attendance (`/app/attendance`)
- Attendance uses explicit **Start Shift** and **End Shift** events, never login/logout timestamps.
- Vendor Admins can manually close forgotten shifts with an audited reason.

## 9. Super Admin Portal (`/admin`)
- **Platform Analytics** (`/admin`): Read-only global sales trends, vendor performance, Udhari, and exception counts.
- **Vendors** (`/admin/vendors`): Add new vendor shops, switch each vendor's Udhari interface (**WhatsApp UI** vs **Classic UI**), or approve/suspend existing vendor accounts (audited).
- **Data Explorer** (`/admin/explorer`): Server-side paginated, searchable spreadsheet views across all 15 platform tables with CSV & XLSX export.
- **Audit Logs** (`/admin/audit-logs`): Immutable trail of sensitive actions and Super Admin views.

## 10. Offline Mode & PWA Installation
- Click the **Install App** button in the top header (on the home page, Vendor App, or Super Admin Portal) to install Chai CRM on Android Chrome or desktop browsers.
- When offline, product catalogs are served from IndexedDB and Cash/UPI sales are queued locally with UUID idempotency keys. Offline Udhari is restricted by default.
- When connectivity returns, tap **Sync Now** (or wait for auto-sync) in the top banner.


Running Locally
Terminal 1: npm run db:local (starts local PostgreSQL on 127.0.0.1:5432)
Terminal 2: npx prisma db push && npm run db:seed && npm run dev
Open http://localhost:3000/app (Vendor: 9876543210 / Vendor@123, Employee: 9876500001 / Emp@123) or http://localhost:3000/admin (Super Admin: 9999999999 / Admin@123).