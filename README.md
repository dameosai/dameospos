# DameosPOS

DameosPOS brings counter sales, kitchen tickets, menu management, reservations, staff accounts and sales reporting together in one Next.js and Express application. Supabase PostgreSQL holds the operational records, image uploads, public form submissions and session state. The browser retains only the display theme across sessions. There is no second Supabase Auth login.

## First installation

1. Install Node.js 24 and run `npm ci`. Obtain the private root `database.sql` directly from the project owner. Keep a protected copy outside Git. Run it in the Supabase SQL Editor as the database owner. Repeat runs preserve the existing account and password.
2. Set server-only `POSTGRES_URL` in the ignored root `.env` to a TLS PostgreSQL connection with permission to assume `dameos_api`. Prefer a dedicated login granted that role. Use `PG_CA` for a custom Supabase CA certificate if needed. Never expose these variables through NEXT_PUBLIC.
3. Run `.\start.ps1` or `npm run dev`. If port 3000 is in use, run `.\start.ps1 -Port 3188` and use localhost on that port. Open `/cafe-demo/auth/login`. Use the privately supplied initial credentials locally and immediately choose a unique password of 12 or more characters (72 UTF-8 bytes maximum). Sign in again. Production rejects the unchanged bootstrap password.
4. Create real categories, dishes and employees in the admin portal. Configure each real table through the SQL Editor with `select dameos.add_dining_table('TABLE_NAME', 4, 'SECTION_NAME');` using your own name, capacity and section. No sample business records are inserted.
5. Set up a PIN in staff settings using the account password on first setup. PIN entry unlocks a locked session. A new session requires a password. Authenticator enrollment uses a per-account QR code.

## Deployment

Run `npm run build` then `npm start` on a persistent Node.js host behind HTTPS. Use one origin for Next.js and Express. A static or default Vercel Next.js deployment would omit the Express process. Set `APP_ORIGIN` to the exact HTTPS origin without a trailing slash, `APP_JWT_SECRET` to a dedicated random signing key of at least 32 bytes, and `PORT` to the internal listening port. Keep the development server private. Check `/api/health` for process liveness and confirm database readiness by signing in.

For password recovery and email or WhatsApp verification, supply `DELIVERY_URL` and `DELIVERY_TOKEN` for a trusted HTTPS endpoint. It receives a bearer-authenticated JSON POST containing `channel`, `to`, `kind` and `code`, and must return a successful status after accepting the delivery. Configure actual contact details before enabling delivery. Admins can retrieve public form submissions through `GET /api/admin/submissions`. Payment types are recorded at checkout. External card processing is outside the POS.

## Verification

Run `npm test` with the private SQL file present. The test runs in disposable PGlite, replaces the bootstrap hash in memory and never contacts the configured database. Run `npm run build` to verify the frontend. `.\update-dependencies.ps1` upgrades dependencies, runs tests and builds before the npm audit step. Review major upgrades before deployment.
