# Chai CRM — Environment Variables

Copy `.env.example` to `.env` for local development. Never commit `.env` or production secrets.

| Variable | Required | Description | Example (Local Dev) |
|---|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://postgres:postgres@127.0.0.1:5432/chaicrm?sslmode=disable` |
| `AUTH_SECRET` | Yes | 32+ byte secret for signing session cookies | `dev-only-change-in-prod-32-chars-minimum` |
| `NEXT_PUBLIC_APP_URL` | Yes | Base URL for Vendor App (`app.chaicrm.in`) | `http://localhost:3000` |
| `NEXT_PUBLIC_ADMIN_URL` | No | Base URL for Super Admin App (`admin.chaicrm.in`) | `http://localhost:3000/admin` |
| `OTP_SECRET` | Yes | Secret salt for hashing OTPs & customer tokens | `dev-otp-secret-change-in-prod` |
| `NODE_ENV` | No | `development`, `test`, or `production` | `development` |
