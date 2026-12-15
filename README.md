# Likestore Cutters — Production B2B & B2C Industrial CNC Storefront

A full-stack Next.js (App Router + TypeScript strict) industrial CNC & metalworking tooling e-commerce storefront with Prisma ORM, GST Tax Invoicing, real Customer & RBAC Admin portals, Razorpay gateway verification & webhooks, persistent server-side Cart & Wishlist, and automated storefront governance.

---

## Key Architecture & Features

- **Storefront Design & Catalog**:
  - Clean industrial aesthetic (`#FFFFFF` canvas, `#FFD400` primary CTA accents, `#FAF6E8` surface highlights, `#000000` footer) inspired by leading CNC tooling distributors.
  - Multi-level Shop mega-menu & Authorized OEM Brands directory (`Taparia`, `Insize`, `Tabikut`, `Mars-Tech`, `TurnMax`, `TurboCut`, etc.).
  - 18-category showcase, circular mobile/desktop category carousel, dynamic hero slideshow, faceted Collection/Search explorer (9 sort modes, Availability counts, Dual Price Slider, Grid/List view toggle, Technical Specification facets), and Product Detail Page with GST tax breakdown, downloadable PDF datasheets, Restock Notify Alerts (`POST /api/restock-alerts`), and review star histograms.
- **GST & Deterministic Tiered Shipping**:
  - Automatic `en-IN` INR formatting (`₹ 4,825.00`), 18% GST base/tax split, intra-state **CGST (9%) + SGST (9%)** vs inter-state **IGST (18%)**, and printable A4 Tax Invoices (`/orders/[orderNumber]/invoice`) with optional 15-character customer GSTIN.
  - Configurable tiered shipping (default: `<= ₹500` → `₹100.00`, `<= ₹2,000` → `₹50.00`, `> ₹2,000` → `₹0.00 Free Expedited Shipping`).
- **Real Authentication & Security**:
  - HTTP-only JWT sessions (`likestore_session`), bcrypt cost-12 password hashing, email/mobile sign-in, confirm-password validation, email verification tokens, password reset emails, change-password inside Account Dashboard, mobile OTP flow with in-memory rate limiting, and CSRF same-origin enforcement on state mutations.
- **Separate Admin Portal (`/admin`)**:
  - Protected via `src/proxy.ts` + server-side `requireAdminPage()` / `requireAdminApi()`. Zero hardcoded credentials in client code and zero public admin signup routes.
  - Includes KPI Overview, Product & Multi-Variant Manager, Categories & Brands Manager, Bulk CSV & PDF Datasheet Importer, Order Fulfillment & Razorpay/Manual Refund Engine, Payment Transaction Ledger, Customer Account Moderation, Coupons, Wholesale RFQs & Support Tickets, Dynamic Hero Banners & Shipping/Content Settings, and immutable `AuditLog` tracking.
- **Razorpay Gateway Integration**:
  - Official `razorpay` Node SDK (`orders.create`, `payments.fetch`, `payments.refund`), `https://checkout.razorpay.com/v1/checkout.js` frontend widget, server-side HMAC-SHA256 verification (`/api/payments/razorpay/verify`), failure recording (`/api/payments/razorpay/failed`), and idempotent webhook handling (`/api/webhooks/razorpay`). Online payments remain disabled (`503`) until real `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` credentials are configured.

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template and configure secrets
cp .env.example .env
# For local SQLite development, change DATABASE_URL to "file:./dev.db".
# Keep the PostgreSQL URL when intentionally using a PostgreSQL database.

# 3. Generate Prisma Client, apply local SQLite migrations, and seed catalog
npm run db:generate
npm run db:migrate
npx prisma db seed

# 4. Provision or rotate an Administrator account securely via CLI
npm run admin:create

# 5. Run development server
npm run dev
```

On Windows PowerShell, invoke `npm.cmd` / `npx.cmd` if script execution policies restrict `npm.ps1`.

---

## Netlify + PostgreSQL Deployment

1. Connect the GitHub repository to Netlify and use `npm run build` as the build command. Netlify's Next.js integration handles the server-rendered app and API routes; do not configure a static export.
2. Create a hosted PostgreSQL database and set `DATABASE_URL` in Netlify to its PostgreSQL connection string.
3. Configure the required Netlify environment variables:
   - `DATABASE_URL` — PostgreSQL connection string.
   - `AUTH_SECRET` — cryptographically random secret of at least 32 characters.
   - `STORE_STATE` — warehouse state used for GST calculation (for example, `Delhi`).
   - `NEXT_PUBLIC_APP_NAME` — public storefront name.
   - `NEXT_PUBLIC_BASE_URL` — canonical HTTPS storefront URL, such as `https://your-site.netlify.app`.
4. Push the Prisma schema to the hosted database with `npm run db:push:pg` (equivalent to `npx prisma db push --schema=prisma/schema.prisma`). Run this from a trusted local environment with the production `DATABASE_URL` set; do not run it during every Netlify build.
5. To seed the production catalog, set `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` securely in the environment before running `npm run db:seed`. Production seeding refuses to use the development default admin credentials.

### Verify a Database Credential Change

If the homepage and catalog search both return HTTP 500, check the Netlify function logs. A Prisma `P1000` error means PostgreSQL rejected the credentials. Use a valid connection string for the existing storefront database so catalog, customer, and order data stay intact. The variable must be available to Netlify Functions in the affected deploy context.

A credential change needs a fresh deploy. On the new deploy, confirm that the homepage (`/`) and catalog search (`/api/search?q=BT40`) both return HTTP 200. Check that search returns known catalog products before taking the change live. Do not re-seed an existing store to fix an authentication error.

If the database is unconfigured or unavailable, the storefront shows a labeled, read-only catalog with three sample tools instead of a server error. Catalog search marks sample responses with `sample: true`. No checkout, payment, or account activity is simulated. Once a deploy can read the existing database using `DATABASE_URL`, it displays the live storefront automatically.

### Optional Netlify Environment Variables

- **Persistent uploads:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` are required for product image/PDF uploads. Netlify's function filesystem is ephemeral; local upload storage is development-only.
- **Payments:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
- **Email:** Either `RESEND_API_KEY`, or `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, and `SMTP_PASS`. Set `EMAIL_FROM` to control the sender.
- **AI-assisted product extraction:** `GEMINI_API_KEY`.
- **Admin bootstrap:** `ADMIN_BOOTSTRAP_NAME` and `ADMIN_BOOTSTRAP_PHONE` are optional; the email and password are needed when seeding production.

`.env` files remain local-only and are ignored by Git. `.env.example` contains placeholders, not real secrets.

### Other Deployment Notes

- Register `https://<your-domain>/api/webhooks/razorpay` in Razorpay for `payment.captured`, `payment.failed`, and `refund.processed` events.
- Run `npm run typecheck`, `npm run lint`, and `npm run build` before deployment.
