# HaathiShop

A headless procurement storefront for heavy equipment, aircraft, lifting machinery, and marine vessels. Strapi 5 stores the 17-item catalogue, structured engineering specifications, dynamic homepage blocks, enquiries, and order records, while Next.js 16 (App Router) renders cached pages with Partial Prerendering and invalidates stale entries on demand instead of triggering full rebuilds.

## Screenshots

| Storefront Home & Dynamic Zone | Equipment Catalogue Grid |
| --- | --- |
| ![HaathiShop Home Hero](assets/home-hero.png) | ![HaathiShop Catalogue Grid](assets/catalogue-grid.png) |

| Asset Detail, Specs & Quote Form | Side-by-Side Comparison Matrix |
| --- | --- |
| ![HaathiShop Product Detail](assets/product-detail.png) | ![HaathiShop Compare Matrix](assets/compare-matrix.png) |

| Reservation Cart & Capped Deposit | Strapi 5 Admin Portal |
| --- | --- |
| ![HaathiShop Reservation Cart](assets/cart-deposit.png) | ![HaathiShop Strapi Admin](assets/strapi-admin.png) |

## Architecture

```mermaid
flowchart LR
  Editor["Strapi Content Manager"] -->|"Draft or Publish"| CMS["Strapi 5 CMS (TypeScript, Port 1337)"]
  CMS -->|"REST and Zod Validation"| Next["Next.js 16 App Router (Port 3000)"]
  CMS -->|"Lifecycle Webhook"| Reval["POST /api/revalidate"]
  Reval -->|"revalidateTag and revalidatePath"| Next
  Buyer["Browser"] -->|"Search, Compare, Cart"| Next
  Buyer -->|"Quote Form: RHF and Zod"| SA["Next.js Server Actions"]
  SA -->|"POST enquiries: 5 per 10m limit"| CMS
  SA -->|"POST orders checkout"| CMS
  CMS -->|"5 Percent Capped Deposit"| Stripe["Stripe Checkout (Test Mode)"]
  Stripe -->|"Raw-Body Signed Webhook"| Webhook["POST /api/stripe/webhook"]
  Webhook -->|"Verify Signature and Reserve"| CMS
```

## Key Design Decisions

- **Capped 5% reservation deposit instead of full checkout:** Multi-million-dollar aircraft, cranes, and marine hulls exceed card-network settlement caps and require pre-purchase logbook or dry-dock surveys. `POST /api/orders/checkout` recalculates `min(round(priceUsd * 0.05), 25000)` per unit strictly from Strapi's database rather than trusting browser totals, then opens a Stripe test-mode Checkout session.
- **Webhook-gated inventory locking:** Units remain `available` when Checkout opens; only a signature-verified `checkout.session.completed` webhook (`POST /api/stripe/webhook` using `strapi::body` `includeUnparsed: true`) transitions the order to `paid` and marks the product `reserved` (or flags concurrent double-reservations as `refund_due`).
- **Typed API boundary without `any`:** Every Strapi 5 REST response is parsed at runtime with Zod schemas in [web/lib/strapi/schemas.ts](web/lib/strapi/schemas.ts) so schema mismatches fail explicitly rather than leaking `undefined` fields into UI components.
- **Next.js 16 Cache Components + on-demand ISR:** Catalogue queries use `'use cache'`, `cacheLife`, and `cacheTag`, while request-time cookies, search filters, and draft checks isolate inside `<Suspense>` boundaries. Route protection for `/account/*` runs in [web/proxy.ts](web/proxy.ts).

## Repository Layout

```text
HaathiShop/
├─ assets/                      # Verified storefront & Strapi admin screenshots
├─ cms/                         # Strapi 5 backend (TypeScript)
│  ├─ config/                   # Middlewares (includeUnparsed: true), plugins, DB (SQLite/Postgres)
│  ├─ database/seeds/           # Idempotent seedCatalog(), 17 equipment assets, catalog.json
│  ├─ src/api/                  # category, manufacturer, product, enquiry, order, account, homepage, global
│  ├─ src/components/           # shared (seo, spec-row, currency-rate, order-item) & blocks (dynamic zone)
│  ├─ src/middlewares/          # 5-per-email / 10-minute in-memory rate limiter
│  ├─ src/utils/                # Deposit calculator, Zod enquiry schema, order fulfillment, revalidator
│  └─ tests/                    # Vitest unit tests (9 tests across 4 files)
├─ web/                         # Next.js 16 App Router storefront (TypeScript strict)
│  ├─ app/                      # /, /search, /category/[slug], /product/[slug], /compare, /cart, /account/*
│  ├─ components/               # Reusable UI library (ui/), dynamic blocks (blocks/), product & layout views
│  ├─ lib/                      # Strapi client + Zod schemas, currency formatter, auth helpers, Zustand store
│  ├─ tests/unit/               # Vitest + React Testing Library tests (6 tests across 3 files)
│  ├─ e2e/                      # Playwright full-stack E2E suite (shop.spec.ts)
│  └─ proxy.ts                  # Next.js 16 cookie guard for /account/*
├─ docker-compose.yml           # PostgreSQL 16 + Strapi 5 + Next.js 16 local stack
└─ .github/workflows/ci.yml     # Lint, strict typecheck, Vitest, and production builds
```

## Catalogue & Data Sources

The bootstrap seed populates 8 divisions (`Planes`, `Helicopters`, `Forklifts`, `Cranes`, `Earthmoving`, `Submersibles`, `Ships`, `Yachts`), 12 manufacturers, 17 equipment models, and Strapi Media Library uploads on first start without manual admin configuration.

- Indicative prices reflect published MSRP, broker listings, or marked estimates as of January 2026 (`priceAsOf` and `priceNote` stored per entry).
- Images combine local studio renders (`AI Studio Render / HaathiShop`) and CC-licensed Wikimedia Commons photography, with attribution stored in `imageCredit`.
- This is a demo storefront, not real listings.

## Local Setup

Requirements: Node.js 24 LTS (npm 11, matching the committed lockfiles).

1. Configure environment files:

```bash
cp cms/.env.example cms/.env
cp web/.env.example web/.env.local
```

   Generate random secrets for `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, and `ENCRYPTION_KEY` in `cms/.env`. For Stripe test checkout, also set `STRIPE_SECRET_KEY` (`sk_test_...`) and `STRIPE_WEBHOOK_SECRET` (`whsec_...`).

2. Install dependencies:

```bash
cd cms && npm install
cd ../web && npm install
```

3. Build and run Strapi (first start seeds all 17 products, media files, single types, and public/authenticated permissions):

```bash
cd cms
npm run build
npm run start
```

   Create or sign in to your Strapi admin account at `http://localhost:1337/admin`.

4. Build and run Next.js:

```bash
cd web
npm run build
npm run start
```

   Open `http://localhost:3000`.

5. Optional Stripe webhook forwarding for local test payments:

```bash
stripe listen --forward-to localhost:1337/api/stripe/webhook
```

6. Optional full Docker Compose stack (PostgreSQL 16 + Strapi + Next.js):

```bash
docker compose up --build
```

## Using Strapi Admin

- **Content Manager:** Edit `Product`, `Category`, `Manufacturer`, `Homepage` (Dynamic Zone), and `Global` records at `http://localhost:1337/admin`. Saving or publishing automatically pings `/api/revalidate` so live pages refresh without rebuilding.
- **Draft Preview:** Save a `Product` draft in Strapi, then visit `http://localhost:3000/api/draft?secret=haathishop-dev-draft-secret&slug=<product-slug>` to inspect unpublished edits.
- **Enquiries & Orders:** Inspect incoming quote/viewing requests in `Enquiry` and test reservation records in `Order`.

## Verification

Run unit tests, typechecks, and E2E checks:

```bash
# CMS (TypeScript check, Vitest unit tests, Strapi production build)
cd cms
npm run typecheck
npm test
npm run build

# Web (ESLint, strict TypeScript check, Vitest + RTL tests, Next.js build)
cd ../web
npm run lint
npm run typecheck
npm test
npm run build

# End-to-end Playwright journey (requires both cms on :1337 and web on :3000 running)
npm run test:e2e
```

Measured verification results:
- `cms`: `tsc --noEmit` (0 errors), Vitest `4/4` test files (`9/9` tests passed), `strapi build` passed.
- `web`: ESLint (0 errors), `tsc --noEmit` (0 errors), Vitest `3/3` test files (`6/6` tests passed), `next build` prerendered `46/46` routes against seeded Strapi data.
- Live E2E (`web/e2e/shop.spec.ts`): Playwright passed across homepage dynamic blocks, `/category/planes`, `/search`, `/compare`, `/product/triton-3300-6` quote submission, `/cart` capped deposit, `/register` + `/account` + `/account/saved`, `/api/draft` preview toggle, and `/api/revalidate` (`401` unauthorized / `200` authorized), plus `201 x 5, 429` enquiry rate-limit verification.

## Known Limits

- Enquiry email notifications log structured receipts to the Strapi server console unless `SMTP_HOST` is configured.
- The enquiry rate limiter stores timestamps in memory and resets when Strapi restarts.
- Orders flagged `refund_due` (when two concurrent buyers check out the same last unit) require manual refund handling in the Stripe dashboard.
- Licensed under the [MIT License](LICENSE).
