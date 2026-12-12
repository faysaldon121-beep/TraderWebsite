# Al Masoom Trader — Next.js E-commerce System

Secure, high-performance storefront for **almasoomtrader.pk** data (105 real products, 189 images, real business info), built with Next.js 15 (App Router) + TypeScript.

## Quick start

```bash
npm install
cp .env.example .env.local   # set ORDER_SECRET + admin credentials (see below)
npm run build && npm start   # production
# or: npm run dev
```

Preview: http://localhost:3000 · Admin panel: http://localhost:3000/admin

## Admin panel (built-in, zero external services)

Fully integrated into the same Next.js app — no separate package, no third-party SaaS. Screenshots in `screenshots/` (14: storefront + full admin flow).

| Route | What it does |
|---|---|
| `/admin` | Dashboard — revenue, pending orders, stock alerts (out-of-stock + low stock), recent messages |
| `/admin/orders` | All orders, expandable details (items, address, phone, notes), status dropdown → `pending / confirmed / delivered / cancelled` (live-updates customer tracking) |
| `/admin/products` | All 105 products, edited rows highlighted; per-product edit page |
| `/admin/products/[id]` | Edit price / old price / stock / availability / description → **live on the storefront instantly** (ISR revalidation); "Reset to Original" restores scraped values |
| `/admin/messages` | Contact-form inbox with delete |

**How edits work:** admin changes persist as runtime overrides in `data/overrides.json`, applied on top of the build-time catalogue — no database required, survives restarts, instantly revalidated on the store.

**Admin auth:** credentials come from env — `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` (scrypt format). Generate a hash:

```bash
node -e "const {randomBytes,scryptSync}=require('crypto');const s=randomBytes(16);const p='YOUR_PASSWORD';console.log('scrypt:'+s.toString('base64')+':'+scryptSync(p,s,64).toString('base64'))"
```

Session: HMAC-SHA256-signed token in an HttpOnly, SameSite=Strict, Secure-(on https) cookie, 8-hour expiry. Login rate-limited to 8 attempts / 5 min / IP.

## Features

**Storefront (100% of the 105 scraped products)**
- Home with hot deals, category tiles, live store stats
- Catalog `/products` — search, category/brand/price/stock filters, 5 sort modes, pagination (works without JavaScript — plain GET form)
- Product pages with gallery, specs table, description, stock/warranty/condition badges, related products
- 6 category pages, about / contact / privacy / returns / terms (real scraped content)
- Cart (localStorage-persisted), COD checkout, WhatsApp order deep-link, order confirmation with receipt link, order tracking by number + phone

**Security (standard hardening)**
- Strict CSP with per-request nonce + `strict-dynamic` (XSS mitigation)
- Security headers: HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy
- Rate limiting: 30 req/min/IP on `/api/*` (sliding window) → 429
- CSRF: SameSite + Origin/Host cross-origin rejection on all POSTs
- Zod schema validation on every API input + 32 KB body cap
- Prices & stock **always recomputed server-side** — client values never trusted
- Orders signed with HMAC-SHA256 (`ORDER_SECRET`) — tampered records are detectable; confirmation pages need a valid order-bound token
- Phone-masked order tracking, no full address exposure
- `poweredByHeader: false`, robots.txt blocks API/cart/checkout, `.env*` gitignored

**Performance**
- All 105 product pages + 6 categories + 3 policies **statically pre-rendered** (SSG), ISR `revalidate: 300`
- `next/image` with AVIF/WebP output + 1-year immutable cache on `/img/*`
- Zero runtime DB — catalogue imported at build; O(1) lookup maps
- No external fonts/CDNs; ~103 kB shared First Load JS
- 189 product images optimized (max 1000 px, JPEG q80) — 73 MB → 11 MB

## Data pipeline

`scripts/prep_data.py` regenerates app data from the scrape in `/home/user/almasoom_scrape/`:
- `src/data/products.json` — full records (descriptions, specs)
- `src/data/catalog-lite.json` — client-safe card fields (~44 KB)
- `src/data/content.json` — business info + about/contact/policies text
- `public/img/` — optimized images (hash-named, deduped)

## Structure

```
src/
  middleware.ts            security middleware (CSP, headers, rate limit, CSRF)
  app/                     pages + API routes (orders, tracking, search, contact, health)
  components/              header, gallery, cart provider, product card, filters…
  lib/                     products (data access), orders (HMAC persistence), security (Zod), content
data/orders/               signed order JSON files (atomic writes)
data/messages/             contact form messages
```

## Test results (65/65 passing)

**Storefront (33):** pages 200 ✓ · CSP/HSTS/XFO headers ✓ · order create → confirm → track flow ✓ · server-side price integrity ✓ · invalid input 400 ✓ · cross-origin 403 ✓ · bad token rejected ✓ · rate limit 429 ✓ · orders persisted ✓

**Admin (32):** gate redirect ✓ · wrong creds 401 ✓ · login + HttpOnly cookie ✓ · all 5 admin pages ✓ · APIs blocked w/o session 401 ✓ · status update reflects in customer tracking ✓ · product edit live on storefront ✓ · invalid edit 400 ✓ · unknown id 404 ✓ · reset restores original ✓ · message delete ✓ · logout ✓

## Screenshots

`screenshots/01-home.png` … `14-admin-messages.png` — home, catalog, product detail, cart, checkout, tracking, contact, category page, admin login, dashboard, orders, products, product editor, messages inbox.

## Configuration (.env.local)

| Variable | Purpose | Default |
|---|---|---|
| `ORDER_SECRET` | HMAC key for orders/tokens (required, ≥24 chars) | — |
| `NEXT_PUBLIC_SITE_URL` | canonical URLs / sitemap | http://localhost:3000 |
| `SHIPPING_FEE` | flat COD shipping (PKR) | 250 |
| `FREE_SHIPPING_OVER` | free-shipping threshold (PKR) | 5000 |

> Notes: shipping fee is configurable (the original site only states free delivery over ₨5,000). Orders/messages persist as JSON files — swap in Postgres by replacing `src/lib/orders.ts`. For real payments, add a PSP (Stripe/JazzCash) — checkout is COD + WhatsApp by design.
