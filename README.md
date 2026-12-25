# DameosPOS

## POS product views

Choose **Card** or **List** beside the product search field. List view shows a thumbnail, category, availability, price and cart action in each row. Switching views keeps the current search, category and cart. The browser remembers the selection and defaults to Card.

## Bluetooth kitchen tickets

**Terminal Setting → Printer → Print darkness** applies to both portals in the current browser. Start with **High** (default). Choose **Highest** if paper looks faint or **Medium** if characters run together. Use **Test Print** to check the selected level and a sample item before printing a full receipt.

The selected Kitchen or Customer preview is converted locally to a 384-dot monochrome image. Kitchen tickets include preparation instructions and item counts. Customer copies include the displayed totals, payment details, coupon and barcode. Cart tickets are marked OPEN CART and UNPAID. The printer test button still sends a short diagnostic strip.

In either **POS → Terminal Setting → Printer** or **Kitchen → Terminal Setting → Printer**, choose **Connect Printer**, select **SC03h-9DA9**, then use **Test Print**. In Kitchen, open an order’s **KOT** preview and click **Print KOT**. Use **Disconnect** before switching terminals. A reload or new tab may require selecting the printer again.

Only one app should hold this printer. Disconnect iPrint Utility even if Windows already shows the printer as paired. The browser sends the ticket directly over Bluetooth on AE30/AE01 using iPrint-compatible raster lines. No desktop bridge runs on Vercel.

Load paper, switch on the GB02 advertising as **SC03h-9DA9**, and disconnect any companion app. Open POS directly over HTTPS (including Vercel) or localhost in a Web Bluetooth browser such as Chrome on Android or Chrome/Edge on Windows. Enable Bluetooth and allow nearby device access.

With an empty cart, click **Test Printer**, select your printer and verify the test strip. With items, **Print KOT** sends an unpaid kitchen ticket without saving a sale. After payment select the kitchen or customer tab to print. For a saved order use **Orders → Reprint KOT** and confirm the selected receipt. Keep the tab open through transfer. Check the paper before retrying. A sent message confirms transfer only.

The browser communicates directly with the [SC03h iPrint protocol](https://github.com/shubhambelbase/mini-print-studio/blob/main/iPrint_SC03h_Protocol_Documentation.md) printer. No Vercel environment variables, drivers or database changes are required. Other firmware or Bluetooth names may need a different profile.

DameosPOS brings counter sales, kitchen tickets, menu management, reservations, staff accounts and sales reporting together in one Next.js and Express application. Supabase PostgreSQL holds the operational records, image uploads, public form submissions and session state. The browser remembers the display theme, catalog view and printer darkness across sessions. There is no second Supabase Auth login.

## First installation

1. Install Node.js 24 and run `npm ci`. Obtain the private root `database.sql` directly from the project owner. Keep a protected copy outside Git. Run it in the Supabase SQL Editor as the database owner. Repeat runs preserve the existing account and password.
2. Set server-only `POSTGRES_URL` in the ignored root `.env` to a TLS PostgreSQL connection with permission to assume `dameos_api`. Prefer a dedicated login granted that role. Use `PG_CA` for a custom Supabase CA certificate if needed. Set `APP_ORIGIN=http://localhost:3000` and `APP_JWT_SECRET` to a persistent, locally generated random signing key of at least 32 bytes. Keep development and production keys separate. The launcher adapts the local origin to the chosen port. Never expose these variables through NEXT_PUBLIC.
3. Run `.\start.ps1` or `npm run dev`. If port 3000 is in use, run `.\start.ps1 -Port 3188` and use localhost on that port. Open `/` (redirects to `/auth/login`). The initial administrator signs in directly after running the current SQL. Re-running it preserves the stored password. Use a unique strong password before exposing the site publicly.
4. Create real categories, dishes and employees in the admin portal. Configure each real table through the SQL Editor with `select dameos.add_dining_table('TABLE_NAME', 4, 'SECTION_NAME');` using your own name, capacity and section. No sample business records are inserted.
5. Set up a PIN in staff settings using the account password on first setup. PIN entry unlocks a locked session. A new session requires a password. Authenticator enrollment uses a per-account QR code.

## Deployment

On Vercel use the Next.js preset. The catch-all API function routes requests to Express. Set server-only production variables `POSTGRES_URL` (Supabase pooler), `APP_ORIGIN` (the canonical HTTPS origin, e.g. `https://pos.dameosai.com`) and `APP_JWT_SECRET` (a dedicated random signing key of at least 32 bytes), then redeploy. Check `/api/health` for process liveness and confirm database readiness by signing in. For a persistent Node.js host run `npm run build` then `npm start` behind HTTPS.

For password recovery and email or WhatsApp verification, supply `DELIVERY_URL` and `DELIVERY_TOKEN` for a trusted HTTPS endpoint. It receives a bearer-authenticated JSON POST containing `channel`, `to`, `kind` and `code`, and must return a successful status after accepting the delivery. Configure actual contact details before enabling delivery. Admins can retrieve public form submissions through `GET /api/admin/submissions`. Payment types are recorded at checkout. External card processing is outside the POS.

## Verification

Run `npm test` with the private SQL file present. The test runs in disposable PGlite, replaces the bootstrap hash in memory and never contacts the configured database. Run `npm run build` to verify the frontend. `.\update-dependencies.ps1` upgrades dependencies, runs tests and builds before the npm audit step. Review major upgrades before deployment.
