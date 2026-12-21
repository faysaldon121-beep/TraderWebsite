# Deploying EasyQR to Cloudflare Workers

The 500 at `https://easyqr.faysaldon121.workers.dev/` is fixed, the Workers build now completes, and
the deployment runs the public site as static output with one dynamic feature: the email signup.
Written 21 December 2026. Everything below was verified by building the Worker and running it locally
under `workerd` — not by reading code and hoping.

---

## 0. "Could not find compiled Open Next config, did you run the build command?"

That error is Cloudflare's builder calling `opennextjs-cloudflare deploy` after a build step that only
produced `.next`. `deploy` does not build; it reads `.open-next/.build/open-next.config.edge.mjs`,
which only `opennextjs-cloudflare build` writes. A plain `next build` never creates it, so the deploy
had nothing to read.

The fix is in `package.json`, where the npm scripts now match what CI actually runs:

| Script | Command | Why |
| --- | --- | --- |
| `build` | `opennextjs-cloudflare build` | what Cloudflare Workers Builds runs by default — it must produce the Worker |
| `build:next` | `next build` | a plain Next build, for a Node host that wants one |
| `cf:build` / `cf:preview` / `cf:deploy` | explicit aliases | for running the adapter by hand |

and in `open-next.config.ts`, which sets `buildCommand: "npm run build:next"`. Without that line
OpenNext's default build command is `npm run build` — which is now OpenNext itself — and the build
calls itself forever (I found this the honest way: a build that never finished). Pointing it at
`build:next` breaks the loop and keeps a single build.

Verified with the exact command that failed in CI:

```
npx opennextjs-cloudflare deploy --dry-run
  [custom build] OpenNext build complete.
  Total Upload: 11413.47 KiB / gzip: 2655.64 KiB
  --dry-run: exiting now.
```

---

## 1. The cause

Not a bug in the pages, and not a missing environment variable. **A native binary, loaded too early,
plus no adapter.**

`src/lib/db.ts` opens SQLite through `better-sqlite3`, a Node addon compiled to `.node` machine code.
Workers has no filesystem and no native modules, so that module cannot load. The chain that turned `/`
into a 500 was short:

```
src/app/page.tsx
  └─ getSessionUser()                     src/lib/auth.ts
      └─ import { users } from "./db"     ← evaluated at module load
          └─ export const db = connect()  src/lib/db.ts
              └─ require("better-sqlite3") + fs.mkdirSync()  ← throws on Workers
```

`connect()` ran at **module scope**, so the failure happened on *import*, before any request logic.
Every page and route that touched the session or the database died the same way, and no amount of
route-level error handling could catch it.

Second cause: **there was no adapter**. Next.js 15 does not run on Workers directly. It needs
`@opennextjs/cloudflare`, and the repository had no `open-next.config.ts`, no `wrangler.jsonc` and no
build script that produces a Worker — so the Workers build had nothing to deploy.

---

## 2. What the app does now (both halves of the fix)

### a. Nothing throws at import time

`src/lib/db.ts` exports a **lazily resolved** handle. Importing the module is always safe; running a
query is what needs SQLite, and it fails with a typed error that callers can catch:

```ts
export class DatabaseUnavailableError extends Error { readonly reason: string }

export function databaseStatus(): { ok: boolean; detail: string }   // probe, never throws
export function isDatabaseUnavailable(error: unknown): error is DatabaseUnavailableError
```

`getSessionUser()` treats that error as "signed out" rather than a crash — which is the honest answer:
with no database, no session can be verified.

### b. Deployments without a database say so

`wrangler.jsonc` sets `EASYQR_DB=off`. `src/middleware.ts` reads it and answers the affected requests
deliberately instead of letting them 500:

| Request | Answer on a database-less host |
| --- | --- |
| `/dashboard`, `/dashboard/*`, `/signin`, `/newsletter/unsubscribe` | rewritten to the static `/database-required` page (URL is kept, so links still work) |
| `/api/qr`, `/api/dynamic`, `/api/folders`, `/api/presets`, `/api/newsletter`, `/api/auth`, `/api/checkout`, `/api/webhook`, `/api/report` | `503` JSON: `{"ok":false,"error":"database_unavailable",…}` |
| `/r/{code}` | `503` page: *"This link is unavailable … The printed code itself is fine — try again later."* |
| `/api/me` | `200 {"signedIn":false,…}` — the page chrome shows the signed-out state instead of logging a failed request |
| everything else | untouched |

With a real database configured, the middleware returns `NextResponse.next()` and is out of the way.
Root and dashboard `error.tsx` boundaries catch the case where a database *exists* but fails mid-request.

### c. The landing page is static; the email form is the only dynamic thing

`/` and the four type pages are prerendered. They used to ask `/api/me` on mount from the generator
and the ad slot, which meant a "static" page made a request that needed a server to answer. Now:

- the generator resolves the session **only when an action needs it** — Save or Make it dynamic —
  through `fetchSession()` (`src/components/use-session.ts`);
- the ad slot probes the plan only when `NEXT_PUBLIC_ADSENSE_CLIENT` is set, because otherwise it
  renders nothing anyway;
- the newsletter form is the one thing that posts, and only when the visitor submits it.

### d. The email form has its own storage, so it works on Workers too

Everything that runs in the browser is static; the signup needs somewhere to put an address. Rather
than port the whole relational layer, the subscriber list has one narrow store
(`src/lib/subscribers-store.ts`) with two implementations:

| Host | Storage | Behaviour |
| --- | --- | --- |
| Node | SQLite (`src/lib/db.ts`) | unchanged, plus the welcome `.eml` in the outbox |
| Worker + D1 binding | D1 | the address is stored; the reply says "You are on the list." — no promise of an email that was never written |
| Neither | — | `503 {"error":"Email signup is not configured on this deployment"}` |

Enable it with two commands (the config block is in `wrangler.jsonc`, commented out):

```bash
npx wrangler d1 create easyqr                     # paste the id into wrangler.jsonc
npx wrangler d1 execute easyqr --remote --file=migrations/0001_subscribers.sql
```

Verified locally against Miniflare's D1: signup `200` and a stored row, then unsubscribe by token
`200` with `status='unsubscribed'` and a timestamp, then re-subscribing the same address in different
case re-confirmed the one row instead of duplicating it. With the binding removed, the same form
answers `503` with the message above and the rest of the site is untouched.

### e. It builds

| File | Purpose |
| --- | --- |
| `open-next.config.ts` | `defineCloudflareConfig({})` — default ISR cache is in-memory, no KV binding to provision |
| `wrangler.jsonc` | worker name `easyqr`, `main: .open-next/worker.js`, `compatibility_flags: ["nodejs_compat"]`, assets binding, `EASYQR_DB=off`, `NEXT_PUBLIC_SITE_URL`, and `build.command: npm run cf:build` so that **`npx wrangler deploy` builds the Worker itself** |
| `package.json` | `build` = `opennextjs-cloudflare build`, `build:next` = `next build`, plus `cf:build`, `cf:preview`, `cf:deploy` |
| `@opennextjs/cloudflare` + `wrangler` | dev dependencies (also required `next` ≥ 15.5.31 — bumped) |

---

## 3. Verified on a real Worker runtime

```
npx opennextjs-cloudflare build     → Worker saved in .open-next/worker.js
npx wrangler dev --local            → workerd, port 8787
```

| Route | Status | Body |
| --- | --- | --- |
| `/`, `/blog`, `/scan`, `/bulk-qr-code-generator`, 4 × type pages | **200** | real pages |
| `/pricing` | **200**, `noindex, nofollow` | unlisted: kept for old URLs, not linked or in the sitemap |
| `/api/health` | **200** | `database: { ok: false, detail: "Database unavailable: EASYQR_DB=off" }` |
| `/api/me` | **200** | `{"signedIn":false,"plan":"free","limits":{"dynamic":3,"bulk":20,"scans":1000}}` |
| `/dashboard`, `/dashboard/newsletter`, `/signin` | **200** | `/database-required` ("This deployment runs without a database") |
| `/api/qr`, `/api/presets`, `/api/newsletter/subscribe`, `/api/auth/register` | **503** | `database_unavailable` JSON |
| `/r/abc123` | **503** | "This link is unavailable" |

Before this change, on the same runtime: `/dashboard`, `/r/abc123` and `/api/me` were all **500**.

`npx wrangler deploy --dry-run` was then run against the committed config and printed
`[custom build] OpenNext build complete.` followed by `Total Upload: 11413.33 KiB / gzip: 2655.62 KiB`
— i.e. the deploy command builds the Worker and the bundle fits the free plan's 3 MB gzipped limit.

The Node path was re-verified unchanged afterwards: `npm run build` (23 static routes),
`npm test` **95/95**, and on a Node server `/signin` still renders the real form, `/dashboard` still
`307`s to `/signin?next=/dashboard`, and `/api/health` reports `database: { ok: true }`.

---

## 4. What a database-less host cannot do

| Feature | Needs |
| --- | --- |
| Accounts, sign-in, dashboard | SQLite → **D1** on Cloudflare |
| Dynamic QR redirects `/r/{code}`, scan analytics | SQLite → D1 |
| Newsletter subscribe / send / export | D1 **and** a writable store (R2) |
| Stripe checkout + webhook | Node runtime (dormant by design anyway) |

Marketing pages, the generator, all twelve QR types, PNG/JPG/SVG/PDF export, bulk ZIP and the scanner
are **pure client JavaScript** — no server, no database, nothing to fail.

---

## 5. Deploying: pick one

### A. Node host — everything works today

Railway, Render, Fly.io, a VPS, or any Docker host with a persistent volume for `data/`.

```bash
npm ci && npm run build
DATABASE_URL="file:./data/easyqr.db" \
NEXT_PUBLIC_SITE_URL="https://your-domain" \
NEXTAUTH_SECRET="$(openssl rand -base64 32)" \
npm start
```

Mount a volume at `data/` so the database and outbox survive redeploys. This is the only option where
the current code runs unmodified and every feature is live.

### B. Cloudflare Workers — marketing site + generator (what is configured now)

In the Cloudflare dashboard, **Workers & Pages → easyqr → Settings → Build**:

| Setting | Value |
| --- | --- |
| Build command | `npm run cf:build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | repository root |
| Node version | 22 |

Three things to know about this configuration:

1. **The build command is what was wrong.** An empty or plain-`next build` build command produces
   `.next`, and the deploy then fails with *"Could not find compiled Open Next config"*. `npm run
   cf:build` is `opennextjs-cloudflare build`, which writes `.open-next/worker.js` and the compiled
   config the deploy needs. A successful build log contains `Worker saved in .open-next/worker.js` and
   `OpenNext build complete.`
2. **`wrangler.jsonc` also declares `build.command: npm run cf:build`**, so `wrangler deploy` rebuilds
   before uploading. That is deliberate belt-and-braces from when the build step was wrong: it costs
   one extra build per deploy (about 50 s) and makes the deploy succeed even if the dashboard setting
   is misconfigured. Remove the `build.command` block once you trust the dashboard setting.
3. **`NEXT_PUBLIC_SITE_URL` has to exist at build time too**, not just as a runtime `var`. Next
   inlines `NEXT_PUBLIC_*` while building, so if the build environment does not have it, the client
   bundle and canonical URLs fall back to `http://localhost:3000` even though the Worker's own
   environment has the right value. Add it under **Settings → Build → Variables**, alongside the
   `vars` entry in `wrangler.jsonc`. `/api/health` reports `siteUrl: { ok: false }` when the deployed
   runtime cannot see it.
4. **Leave dev dependencies installed during the build** — `@opennextjs/cloudflare` and `wrangler` are
   `devDependencies`, as in Cloudflare's own template.

**Do you need `NEXTAUTH_SECRET`?** Not for this deployment. It signs the session JWT and the
password-gate cookie on dynamic links, so it is only used once accounts or password-protected codes
exist — and both of those need a database, which this host does not have. `/api/health` reports it as
`missing (accounts and password-protected links stay off)` and everything else is unaffected.

It becomes mandatory the day you enable accounts (Node host, or the D1 port). Generate and set it
without ever writing the value down:

```bash
openssl rand -base64 32 | npx wrangler secret put NEXTAUTH_SECRET
```

`NEXTAUTH_URL` is *not* a secret — it is the public origin, and it is already a `var` in
`wrangler.jsonc`.

`NEXT_PUBLIC_SITE_URL` and `EASYQR_DB=off` are already in `wrangler.jsonc` under `vars` — move them to
the dashboard if you prefer, but keep the values. After deploying, open `/api/health`: it reports, for
that host, which subsystems work.

Expect the public site to be fully functional and the four "needs a database" feature groups to answer
with the honest page or 503 described above.

### C. Cloudflare Workers **with D1** — the full app on the edge

The real port. `better-sqlite3`'s API is synchronous; D1's is promise-based, so this is a data-layer
rewrite, not a config change:

1. `npx wrangler d1 create easyqr`, then bind it as `DB` in `wrangler.jsonc`.
2. Apply the existing `SCHEMA` SQL from `src/lib/db.ts` with `npx wrangler d1 execute easyqr --file=...`.
   D1 *is* SQLite, so the DDL is compatible as-is.
3. Reimplement the repositories in `src/lib/db.ts` against the D1 binding — every method becomes
   `async`, and every caller gains an `await`. The interfaces are isolated in that one file; that is the
   whole point of the "only DB access point" rule.
4. Remove `EASYQR_DB=off` and the middleware stand-down; `databaseStatus()` should probe D1 instead.
5. Replace `src/lib/outbox.ts` file writes with an R2 bucket binding.

Budget a day, not an afternoon. `tests/database-optional.test.ts` and the `/api/health` contract stay
valid throughout, which is what makes the port safe to attempt.

---

## 6. Also worth checking on any deployment

- **`NEXTAUTH_SECRET` missing** → no session can be signed or verified. Production fails closed: there
  is no shared fallback to sign with, so a forged cookie is worthless, sign-in errors loudly if anyone
  tries it, and session lookups report "signed out" rather than 500ing. `/api/health` reports
  `authSecret: { ok: false }` with the visitor impact (it never prints the value, only whether one
  exists). Development and tests keep a fixed fallback so a fresh clone runs unconfigured.
- **`NEXT_PUBLIC_SITE_URL` unset** → canonical URLs, sitemap entries, short links and unsubscribe links
  all fall back to `http://localhost:3000`. Set it to the real origin, including on preview deployments.
  It must be a full URL: a bare host (`easyqr.faysaldon121.workers.dev`) used to fail the build with
  `TypeError: Invalid URL ... input: 'easyqr.faysaldon121.workers.dev'`, because `metadataBase` calls
  `new URL()` while pages are collected. `src/lib/site-url.ts` now assumes `https://` when the scheme is
  missing, trims a trailing slash or path, and falls back to localhost rather than throwing, so a sloppy
  value degrades the SEO tags instead of breaking the deploy. `/api/health` reports both what was
  configured and what it became.
- **`NEXT_PUBLIC_CF_ANALYTICS_TOKEN` unset** → no analytics at all, by design. Set it as a *build* variable
  (Settings → Build → Variables), not only as a runtime one: Next inlines `NEXT_PUBLIC_*` at build time. The
  beacon additionally waits for the visitor to accept analytics in the cookie banner, so a token alone sends
  nothing. Create the Web Analytics site with **"Enable"** rather than the EU-excluding default, and use
  **JS snippet installation**.
- **`/bulk`** redirects (308) to `/bulk-qr-code-generator`; that only works where the Next server runs
  (option A or B), not on a static export.
- **`data/outbox/`** grows with every newsletter send; it is gitignored, and it is the thing to check
  first when a send "did nothing".
- **`EASYQR_DB=off` left set after adding D1** → the site keeps answering "no database". It is a
  deliberate switch, not an auto-detection, so it must be removed when the database arrives.
- **`Application error: a client-side exception has occurred` on a page with a QR preview** → in a
  browser console this shows up as `TypeError: Cannot read properties of undefined (reading
  'hideBackgroundDots')`. `qr-code-styling` merges options with `Object.assign({}, defaults, options)`
  and then reads `options.imageOptions.hideBackgroundDots`, so passing `imageOptions: undefined` (which
  looks harmless) wipes its default and the renderer throws. `src/lib/qr-options.ts` therefore only adds
  the `imageOptions` key when a logo exists; `tests/qr-options.test.ts` replays the library's merge so
  the mistake fails in CI instead of in production. To confirm a deployment, load `/` in a browser:
  the preview box should show a drawn QR code and the console should stay empty.
- **A page renders but the preview area stays empty** → the renderer is imported lazily on purpose, so
  the first paint has no QR code. If it never appears, the lazy chunk failed to load; check the network
  panel for a 404 on a hashed `app/…js` file, which usually means a stale cached document after a
  deploy (hard refresh).
