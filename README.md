# Chai CRM

**Vendor-trust, sales-accountability, inventory, Udhari/Khata, cash custody, and employee-management PWA for chai vendors and small retail shops.**

## Tech Stack
- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 + Oxblood & White Design System (`#FFFFFF`, `#4B101D`, `#7B1E32`, `#F8F5F5`, `#211A1C`)
- **Icons**: Lucide React (with reusable Icon Picker)
- **Database & ORM**: PostgreSQL + Prisma ORM
- **Tables & Charts**: TanStack Table + Recharts
- **Offline & PWA**: Web App Manifest + Service Worker + IndexedDB (`idempotent` UUID sync)

## Quick Start (Local Development without Docker)
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Start the local PGlite PostgreSQL server (in a terminal) or run the all-in-one dev script:
   - `npm run db:local` (starts local PostgreSQL wire server on `127.0.0.1:5432`)
   - `npx prisma db push`
   - `npm run db:seed` (creates Super Admin, demo vendor, employees, products, recipes, customers)
   - `npm run dev`
4. Open:
   - Vendor App: `http://localhost:3000/app`
   - Super Admin App: `http://localhost:3000/admin`

## Documentation
- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DATABASE.md](DATABASE.md)
- [API.md](API.md)
- [SECURITY.md](SECURITY.md)
- [ENVIRONMENT.md](ENVIRONMENT.md)
- [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md)
- [USER_HANDBOOK.md](USER_HANDBOOK.md)
