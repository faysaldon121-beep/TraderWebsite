# EasyQR — free QR code generator with live preview & dynamic links

Production-ready QR platform built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS**.
Generate, customize and download QR codes for 12 content types entirely in the browser; sign in
optionally to save codes, create **dynamic QR codes** with editable destinations, and see
**privacy-friendly scan analytics**.

> **Live preview:** `npm run dev` → http://localhost:3000

---

## 1. What's inside

| Area | What you get |
| --- | --- |
| **Generator** (hero, above the fold) | 12 types: URL, text, email, phone, SMS, WhatsApp, Wi-Fi, vCard, location, social, iCal event, crypto/payment. Live preview on every keystroke, per-field validation with friendly messages |
| **Customization** | Foreground/background + gradient, 5 dot styles, 3 eye styles + eye colour, logo upload (PNG/JPG/SVG, size slider, background toggle), CTA frame, error-correction picker with automatic "use H with logos" suggestion, size & margin, **contrast checker** that warns on low contrast and inverted colours, 4 preset templates |
| **Export** | PNG up to 4000 px, JPG, SVG (vector), print-ready A4 PDF, copy-image-to-clipboard, print dialog. No watermark, no signup |
| **Accounts** | Email + password (bcrypt) and Google OAuth via NextAuth, JWT sessions |
| **Dashboard** | Saved codes with live thumbnails, rename, duplicate, delete, folders, search, short-link copy |
| **Dynamic QR** | `/r/{code}` short links, editable destination, enable/disable, expiry date, password gate, 302 redirects |
| **Analytics** | Total & unique (hashed-IP) scans, 30-day chart, country, city, device, OS, browser breakdowns |
| **Bulk** | CSV upload → ZIP of SVGs + manifest, built **entirely in the browser** (no upload, no queue). Up to 20 codes per batch |
| **Newsletter** | Signup in the footer and on `/newsletter`, subscriber list, Markdown composer at `/dashboard/newsletter`, one-click unsubscribe, CSV export. Sends are written as real `.eml` files to a file outbox — no provider, nothing claims to be delivered |
| **Scanner** | `/scan` camera + image upload decoding with jsQR, phishing heuristics (shorteners, raw IPs, punycode, http, `javascript:`) |
| **Monetization** | None visible: the product is presented as free. The paid tier still exists in code (plan limits, Stripe Checkout, billing portal, signed webhook) but is dormant — see §11 |
| **SEO/Growth** | 4 server-rendered type landing pages with FAQ + HowTo JSON-LD, sitemap, robots, OG image, MDX blog, GDPR cookie banner, privacy/terms/contact. AdSense-ready slots render only when `NEXT_PUBLIC_ADSENSE_CLIENT` is set |
| **Design** | "Ink & paper" system: serif display type, one burnt-orange accent, hairline rules instead of card grids, light/dark mode, 44px targets, permanent focus rings, reduced-motion-safe. See [`docs/design-system.md`](docs/design-system.md) |
| **Brand** | EasyQR — a 3×3 grid mark, `EasyQR` never `Easy QR`. Renamed from "Scanly" on 19 Dec 2026 |

### Design constraints in one paragraph

No violet or indigo, no gradient washes, no Inter, no centred hero, no grid of identical cards, no
gradient "most popular" pill. One accent (`#B3400A`) reserved for actions, links and focus. Serif
display headings, system sans for UI, mono for payload data, 4px spacing base, 1px hairline rules
instead of shadows. The full rationale, the sources behind it, and the check-list for changing
anything live in [`docs/design-system.md`](docs/design-system.md).

---

## 2. Tech stack (and one deliberate deviation)

- **Frontend:** Next.js 15 App Router, React 19, TypeScript (strict), Tailwind CSS v4, shadcn-style primitives written locally (`src/components/ui`), lucide-react icons.
- **QR rendering:** [`qr-code-styling`](https://www.npmjs.com/package/qr-code-styling) in the browser (SVG output, gradients, logos); [`qrcode`](https://www.npmjs.com/package/qrcode) on the server for bulk ZIPs; **jsQR** decodes codes in tests and in the scanner.
- **Database:** SQLite via `better-sqlite3` behind a typed repository (`src/lib/db.ts`), with `prisma/schema.prisma` kept as the **canonical Postgres schema**.
- **Auth:** NextAuth v4 (Google + credentials, JWT sessions) — no adapter, minimal user rows.
- **Payments:** Stripe Checkout / Billing Portal / webhooks — **dormant by design**. With no
  `STRIPE_*` keys the checkout route returns `503 "Payments are not configured"`; nothing charges,
  no webhook is trusted, and every free feature works. Enable later by setting three env vars
  (README §8). Note: Stripe does not onboard Pakistani merchants — with a PK entity use a
  merchant-of-record (Paddle / Lemon Squeezy) or grant Pro manually via the `plan` column.

> ### Why SQLite instead of Prisma at runtime?
> Prisma downloads its schema/query engines from `binaries.prisma.sh` at install time. This build
> environment has no access to that host, so Prisma cannot run here at all. Rather than ship an
> untested ORM path, the app uses the same relational model through `better-sqlite3` — an
> embedded database with zero external services, which also makes local dev and CI trivial.
> `prisma/schema.prisma` documents the identical tables (User, QrCode, ScanEvent, Preset, Folder,
> Subscription, Report) so a Postgres/Prisma migration is a mechanical swap of `src/lib/db.ts`:
> every query in the app goes through that one module.

---

## 3. Quick start

```bash
npm install
cp .env.example .env.local     # or .env — at minimum set NEXTAUTH_SECRET
npm run db:seed                # demo user + example codes + 240 scan events
npm run dev                    # http://localhost:3000
```

Demo account: **demo@easyqr.app** / **demo-password-123** (created by the seed script; re-running
the seed replaces it). Dynamic demo link: `/r/spring7` → `/dashboard`.

Production:

```bash
npm run build && npm start
```

### Environment variables

See `.env.example`. Required for a full local setup:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | SQLite file, e.g. `file:./data/easyqr.db` (created automatically) |
| `NEXT_PUBLIC_SITE_URL` | Public origin for canonical URLs, sitemap, short links, Stripe redirects |
| `NEXTAUTH_SECRET` | Session/JWT signing + HMAC salt for IP hashing and the link-unlock cookie |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google sign-in (button hides when unset) |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / `STRIPE_PRO_PRICE_ID` | Optional Pro billing |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Optional AdSense publisher id (slots render only when set) |
| `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` | Optional Cloudflare Web Analytics token. Set at **build** time. The beacon loads only for visitors who accepted the cookie banner; unset means no analytics at all |
| `OUTBOX_DIR` | Where newsletter sends are written as `.eml` files (default `./data/outbox`) |
| `NEWSLETTER_ADMIN_EMAILS` | Comma-separated addresses allowed to read the list and send. Empty = open in development, closed in production |

---

## 4. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on `0.0.0.0:3000` |
| `npm run build` / `npm start` | Production build / serve |
| `npm run typecheck` | `tsc --noEmit` |
| `GET /api/health` | Reports runtime + whether the database, filesystem and auth secret work **on that host** — the first thing to call when a deployment 500s |
| `npm run check:links` | Crawls the running site, fails on any orphan page or broken internal link (see `docs/seo/internal-linking.md`) |
| `npm test` | 89 tests: payload formatting, validation, gradient/contrast rules, jsQR decode, redirects, bulk ZIP, plan limits, CSV parsing, email rendering/MIME, subscriber lifecycle |
| `npm run db:seed` | Seed demo data |

---

## 5. Tests

```
# tests 89 · pass 89
```

- **`tests/qr-data.test.ts`** — exact payload strings for all 12 types (Wi-Fi escaping, vCard
  escaping, mailto encoding, iCal timestamps, social URLs, geo vs Maps), validators, contrast rules —
  including gradients, which are only safe if their **weakest stop** passes (a 2.4:1 cyan end slipped
  through until the tests caught it).
- **`tests/qr-decode.test.ts`** — renders each payload to a module matrix, rasterises it like a
  printed code and **decodes it with jsQR**; asserts the decoded string matches the payload. Also
  verifies high-resolution and error-correction-H output.
- **`tests/redirect.test.ts`** — real SQLite + real route handler: 302 destination, scan recorded,
  raw IP never stored (only a 32-char HMAC), DNT strips profiling, disabled → 410, expired → 410,
  unknown → 404, password gate → unlock cookie → redirect.
- **`tests/newsletter.test.ts`** — Markdown → email HTML with escaping (a body cannot inject
  `<script>`), `javascript:` never reaching an `href`, multipart `.eml` round-trip (both parts decode
  back to the originals), RFC 2047 subject encoding, CRLF header-injection resistance, RFC 4180 CSV
  quoting, and the subscriber lifecycle against real SQLite: dedupe, unsubscribe, resubscribe.
- **`tests/bulk.test.ts`** — the real `buildBulkZip` used by the UI: one SVG per row, manifest,
  color application, progress callbacks, a full 20-code batch, ZIP-root traversal guard, plus CSV
  parsing and plan-limit maths.

Tests use isolated SQLite files under `data/` that are deleted afterwards. `DISABLE_RATE_LIMIT=1`
is set by the test process only.

---

## 6. Architecture

```
src/
  app/
    page.tsx                     hero + full generator + FAQ (JSON-LD)
    {url,wifi,vcard,whatsapp}-… 4 SEO landing pages (FAQPage + HowTo schema)
    scan/                       camera / image scanner (jsQR)
    bulk-qr-code-generator/     list → ZIP tool (renders every code in the tab)
    newsletter/                 public signup page + unsubscribe confirm
    dashboard/newsletter/       subscriber list, composer, send history, outbox
    pricing/                    plans + comparison table — UNLISTED: noindex, not in the nav,
                                sitemap or any internal link; kept so old URLs still resolve
    dashboard/                  saved codes, folders, per-code settings
    dashboard/qr/[id]/          analytics: chart + country/city/device/OS/browser
    signin/                     credentials + Google
    r/[code]/route.ts           dynamic redirect (302), scan logging, password gate
    blog/                       MDX blog (+ /blog index) — GFM tables enabled via remark-gfm;
                                each post links 2 posts + 2 tools via <RelatedPosts>
    about/                      who runs the site, why it is free, what it does not do
    compare/                    five dated vendor comparisons + index (buyer-stage SEO)
    privacy/ terms/ contact/    legal + support
    api/
      auth/[...nextauth]        NextAuth handler
      auth/register             email signup (bcrypt, zod, rate limited)
      qr, qr/[id], …/[id]/duplicate   CRUD for saved codes
      dynamic                   create dynamic codes (plan limit enforced)
      presets, folders          brand styles, folders
      report                    abuse reports
      checkout, webhook/stripe  billing
      me                        session + plan + usage
  components/
    generator/                  generator.tsx, type-forms.tsx, style-panel.tsx, download-bar.tsx
    ui/toast.tsx                toast system + theme hook
    site-header / footer / cookie-banner / ad-slot
    dashboard/                  qr-library, scan-chart, qr-settings
  lib/
    qr-data.ts                  payload formatters + validators (pure, tested)
    qr-style.ts                 style model, presets, WCAG contrast maths
    db.ts                       typed SQLite repository (single DB gateway)
    auth.ts                     NextAuth config + getSessionUser()
    plan.ts / bulk.ts           limits and CSV parsing (pure, tested)
    bulk-zip.ts                 browser-side ZIP builder (qrcode + JSZip, also runs in Node)
    newsletter.ts               email rendering, MIME builder, CSV, admin allowlist (pure, tested)
    outbox.ts                   writes .eml/.json sends to disk
    security.ts                 rate limiting, CSRF, IP helper, zod schemas
    shortcode.ts                unbiased short-code generator
prisma/schema.prisma            reference Postgres schema
scripts/seed.ts                 demo data
scripts/check-links.mjs         internal-link crawl: fails on orphans + broken links
tests/                          node:test suites
```

### Newsletter delivery

There is **no mail provider**. `POST /api/newsletter` renders the letter once per recipient and writes
a complete RFC 822 `.eml` (multipart/alternative, base64 parts) into `OUTBOX_DIR`, plus a JSON summary
of who it went to. Open any file in a mail client to see exactly what a subscriber would get. Nothing
is marked as delivered, because nothing was — which is the honest state of a feature shipped without
credentials.

- **Consent:** single opt-in by choice, so the address is subscribed on signup; every message carries a
  per-recipient unsubscribe token, and unsubscribing is a POST from a visible button, never a side
  effect of opening the link.
- **Privacy:** the signup endpoint returns one identical message for new, returning and
  already-subscribed addresses, so it cannot be used to test whether someone is on the list.
- **Access:** the list is readable and sendable only by `NEWSLETTER_ADMIN_EMAILS`. If that variable is
  unset the panel is open in development and closed in production — a missing allowlist must not
  expose subscribers.
- **Ceiling:** 500 recipients per send. Beyond that a real provider is the correct answer, and the
  route says so rather than writing 5,000 files.

### Request security

- **CSRF:** every mutating API route rejects cross-origin `Origin` headers.
- **Rate limits:** sliding windows per IP for registration, dynamic-code creation, saving codes and abuse reports.
- **Validation:** zod schemas on every input; URLs must be `http(s)` — `javascript:`, `data:` and `file:` are rejected.
- **Redirects:** destinations re-validated on create *and* update; every redirect sends `Referrer-Policy: no-referrer` and `Cache-Control: no-store` so analytics stay accurate and referrers don't leak.
- **IP privacy:** only `HMAC-SHA256(ip, secret)` is stored, truncated to 32 hex chars.
- **Headers:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` (camera allowed for `/scan`), `poweredByHeader: false`.

---

## 7. Running without a server

**QR generation needs no server at all.** Every code — preview, PNG/JPG/SVG/PDF export, clipboard,
print, and bulk ZIPs — is rendered by JavaScript in the browser. There are no image APIs, no
queues and no uploads: your Wi-Fi password never leaves the tab.

| Feature | Server required? | Why |
| --- | --- | --- |
| Generate / customize / download QR codes | **No** | `qr-code-styling` renders SVG in the browser |
| Bulk CSV → ZIP | **No** | `buildBulkZip()` runs in the tab (qrcode + JSZip) |
| Scanner (`/scan`) | **No** | jsQR decodes camera frames locally |
| Save to dashboard, folders, presets | Yes | Needs an account + database |
| Dynamic QR codes + analytics | Yes | A redirect is server-side by definition |
| Stripe billing | Yes | Stripe-hosted checkout + webhook |

Guardrail: `grep -rn "fetch(" src/components/generator` returns only the two optional,
button-triggered calls (save / make dynamic). Nothing in the render or download path calls the network.

### Static-only deployment (generator, scanner, bulk, blog, legal)

If you want a zero-backend build on GitHub Pages/S3/Netlify:

1. Delete `src/app/api`, `src/app/dashboard`, `src/app/signin`, `src/app/r`.
2. Make the pages that read a session server-free: in `src/lib/auth.ts` return `null` from
   `getSessionUser()` (they then render the signed-out state), and in
   `src/components/generator/generator.tsx` the Save/Dynamic buttons fall back to the "sign in" panel.
3. Set `output: "export"` in `next.config.mjs` and run `npm run build` → static files in `out/`.

Everything else (12 QR types, customization, all export formats, bulk, scanner, SEO landing pages,
MDX blog) keeps working with no runtime infrastructure.

---

## 8. Deploying

**Vercel + Postgres (recommended)**

1. Swap `src/lib/db.ts` for Prisma (schema provided) and set `DATABASE_URL` to Neon/Supabase.
   The redirect handler can then move to the Edge runtime; it already has no Node-only logic except the DB driver and bcrypt.
2. Set env vars from `.env.example` in the Vercel project.
3. Create a Stripe product/price → `STRIPE_PRO_PRICE_ID`; point a webhook at `/api/webhook/stripe`
   with `checkout.session.completed` and `customer.subscription.*` → `STRIPE_WEBHOOK_SECRET`.
4. Add the Google OAuth redirect URI `https://your-domain/api/auth/callback/google`.

**Notes on the redirect hop:** the route deliberately sends `no-store`. Edge-caching the redirect
would drop scans (and let disabled links keep working), so the trade-off is a fast indexed lookup
instead. If you need sub-10 ms global redirects, cache the lookup (KV/Redis), not the response.

---

### Cloudflare Workers

The repo now ships the OpenNext adapter config (`open-next.config.ts`, `wrangler.jsonc`,
`npm run cf:build`), so a Worker can actually be built and deployed:

```bash
npm run build         # opennextjs-cloudflare build — what Cloudflare Workers Builds runs
npm run build:next    # plain next build, for a Node host
npm run cf:preview    # local workerd preview
npm run cf:deploy     # opennextjs-cloudflare deploy
```

`open-next.config.ts` sets `buildCommand: "npm run build:next"`, because OpenNext's default is
`npm run build` — which is the adaptor itself, and would recurse. The landing page is static and makes
no request of its own; the newsletter form is the one dynamic feature, and it can store addresses in
D1 (`migrations/0001_subscribers.sql`) or in SQLite on a Node host.

Edge runtimes cannot load `better-sqlite3`, so the app is split by design: the whole public surface
(`/`, the thirteen generator landing pages, `/pricing`, `/bulk`, `/scan`, `/blog`, `/newsletter`) is **statically
rendered and imports no database**, and `src/lib/db.ts` no longer connects at import time — queries
throw a typed `DatabaseUnavailableError` that callers can catch. With `EASYQR_DB=off` (already set in
`wrangler.jsonc`) the middleware answers database-backed pages with `/database-required` and their
APIs with a `503 database_unavailable`, instead of a 500.

Verified under `workerd`: every public page `200`; `/dashboard`, `/signin` → the explanation page;
`/api/qr` and friends → `503` JSON; `/api/health` → `database: { ok: false, detail: "EASYQR_DB=off" }`.
The full diagnosis, dashboard build settings, secrets checklist and the D1 port plan are in
[`docs/deploy-cloudflare.md`](docs/deploy-cloudflare.md).

## 9. Phase status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | All QR types, live preview, PNG/SVG | Done |
| 2 | Customization, logo, frames, PDF/JPG, contrast checks | Done |
| 3 | Accounts, dashboard, saved codes, folders, presets | Done |
| 4 | Dynamic QR, redirect, analytics, expiry/password/disable | Done |
| 5 | Bulk (client-side), scanner, SEO pages, blog, cookie banner | Done |
| 6 | Positioning: free-only site, pricing page unlisted, paid tier dormant | Done |
| 7 | Growth: consent-gated analytics, scan→generator CTA, free-proof block, SoftwareApplication schema, mobile download CTA, five comparison pages | Done |

## 10a. Measurement

`src/components/analytics.tsx` loads Cloudflare Web Analytics **only** when both are true: the build has
`NEXT_PUBLIC_CF_ANALYTICS_TOKEN`, and that visitor accepted analytics in the cookie banner (declining means the
beacon is never requested). Cloudflare's beacon sets no cookies and collects no personal data; the consent gate
exists because the privacy page promises a choice.

What it measures: page views, top pages, referrer domains, country, device and Core Web Vitals.
What it cannot measure, per Cloudflare's documentation (checked 19 Dec 2026): custom events, UTM parameters,
sessions or visitor paths. So there is no download-conversion number yet — the upgrade path is Zaraz (free for
1M events/month), which also has a consent workflow. `docs/growth-competitor-and-funnel.md` §6 has the detail.

Two setup notes when creating the Web Analytics site in the Cloudflare dashboard: choose **"Enable"**, not
"Enable, excluding visitor data in the EU", or EEA/UK/Swiss visitors are dropped even though they consent here;
and use **JS snippet installation**, because the beacon is loaded by the app, not injected by the proxy.

## 10b. Who runs the site, and how to contact it

`src/lib/author.ts` is the single source for the pen name (`faysaldon`), the published role, the monogram, the
contact address and the support route. It feeds the About page, every post byline, the `Person` structured data
and the `Reply-To` on newsletter mail.

- **One published address:** `AUTHOR.email` (`Xios.technologies.inc@gmail.com`). It appears on the contact,
  privacy, terms and about pages, always through `AUTHOR.mailto("<subject>")` so the address is never hardcoded
  twice. The `@easyqr.app` mailboxes (`hello@`, `abuse@`, `privacy@`) that used to be printed on those pages were
  never monitored and must not come back — `tests/about-author.test.ts` fails if one reappears.
- **The issue tracker stays** for public, searchable bug reports: <https://github.com/faysaldon121-beep/TraderWebsite/issues>.
- **Newsletter:** `From` remains `EasyQR <hello@<site host>>` for SPF/DMARC, and `Reply-To` is `AUTHOR.email`.
  Sending still needs the outbox to be delivered by hand until a real mail provider is wired up.

## 11. Positioning: free only, paid tier dormant

The site sells nothing. There is no "Pricing" link, no upgrade button, no plan or price in any copy,
and `/pricing` is `noindex`, absent from `sitemap.xml` and unlinked from every page — it still answers
200 so old URLs and bookmarks do not break.

What stays in the codebase, ready to switch on:

- `src/lib/plan.ts` — plan limits (`free`: 3 dynamic codes, 20 per bulk batch). `/api/dynamic` still
  enforces them server-side.
- `src/app/pricing/` — the Free/Pro comparison table and `UpgradeButton`, reachable by direct URL.
- `src/app/api/checkout`, `src/app/api/webhook/stripe` — dormant; they return `503 not configured`
  until the Stripe keys exist.
- `users.plan` column — still grantable by hand.

To re-launch the paid tier: restore the "Pricing" entry in `src/components/site-header.tsx` and
`site-footer.tsx`, add `/pricing` back to `src/app/sitemap.ts`, drop the `robots` override in
`src/app/pricing/page.tsx`, and update `tests/free-positioning.test.ts` (it fails on purpose if any of
those come back without the copy to support them).

Marketing content is unchanged and still published: the five blog posts, their competitor cost tables
and the generator landing pages. Being free does not weaken those arguments — the cost comparison is
about what *other* vendors charge.

## 10. Known limitations

- SQLite is single-node: fine for local dev and small deployments, not for serverless multi-region. Migrate to Postgres before real scale.
- Bulk batch caps (20 / 1000) are now a UI/plan guard rather than a server-enforced quota, because the ZIP is built locally. That is safe — a bypass costs the user their own CPU, not our bandwidth — while dynamic-code limits remain server-enforced.
- Stripe requires real keys; without them checkout returns a clear "not configured" message rather than a fake success.
- Camera scanning needs HTTPS (or localhost) — a browser requirement, not an app one.
- Email sending (verification, password reset) is stubbed by design: no transactional email provider is configured in this environment.
- Locale/country analytics rely on CDN geo headers (`x-vercel-ip-*`); self-hosted deployments will show "Unknown" unless you add a GeoIP source.
- A Cloudflare Workers deployment runs the public surface only. Accounts, saved codes, dynamic links, analytics and the newsletter need a database; on Workers they answer with an honest explanation (see `docs/deploy-cloudflare.md`). A Node host with a volume runs everything today.

## License

MIT — use it, fork it, ship it.
