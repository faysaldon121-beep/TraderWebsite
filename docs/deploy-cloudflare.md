# Deploying EasyQR (and why `workers.dev` returned 500)

Diagnosis of the 500 at `https://easyqr.faysaldon121.workers.dev/`, written 21 December 2026,
plus the three ways to deploy this app and what each one can and cannot do.

---

## 1. The actual cause

Not a bug in the pages, and not a missing environment variable. **A native binary.**

`src/lib/db.ts` opens SQLite through `better-sqlite3`, a Node addon compiled to `.node` machine
code. Cloudflare Workers has no filesystem and no native modules, so that module cannot load. The
chain that turns `/` into a 500 is short:

```
src/app/page.tsx
  └─ getSessionUser()            src/lib/auth.ts
      └─ import { users } from "./db"      ← evaluated at module load
          └─ export const db = connect()   src/lib/db.ts
              └─ require("better-sqlite3") ← cannot load on Workers → throws
```

`connect()` runs at **module scope**, so the failure happens on import, before any request logic.
Every page and route that touched the session or the database died the same way.

Two secondary problems for the same deployment:

- **Filesystem.** Newsletter sends are written as `.eml` files (`src/lib/outbox.ts`). Workers has no
  writable disk.
- **No adapter.** Next.js 15 does not run on Workers directly; it needs `@opennextjs/cloudflare` (or
  `@cloudflare/next-on-pages` for the edge runtime), which the repository had no configuration for.

## 2. What was fixed in the app

Public pages no longer import the database at all, so they render on **any** runtime — Workers, a
static host, a Node server:

| Route | Before | Now |
| --- | --- | --- |
| `/` | ƒ dynamic (imported `auth.ts` → SQLite) | **○ static** |
| 4 × `*-qr-code-generator` | ƒ dynamic | **○ static** |
| `/pricing` | ƒ dynamic | **○ static** |
| `/bulk-qr-code-generator` | ƒ dynamic | **○ static** |
| `/signin` | ƒ dynamic (server redirect if signed in) | **○ static**, redirect happens client-side |

A signed-in visitor is now detected in the browser through `/api/me` (`src/components/use-session.ts`),
which fails soft: if the endpoint errors — no database, no server — the visitor is simply treated as
signed out and the generator still works.

**Added: `GET /api/health`** — returns JSON naming which subsystem is broken on the host it runs on:

```json
{
  "runtime": "edge",
  "checks": {
    "database":   { "ok": false, "detail": "Cannot find module 'better-sqlite3'" },
    "filesystem": { "ok": false, "detail": "not implemented" },
    "authSecret": { "ok": true,  "detail": "set" }
  },
  "impact": { "database": "static pages still work; accounts, dashboard, /r/{code} and newsletter cannot" }
}
```

Open `https://<your-domain>/api/health` on any deployment and it will tell you the same thing this
document says, for that host, without log access. It never prints secret values.

**Verified against this repo** (21 Dec 2026): with `DATABASE_URL` pointed at an unwritable path, every
public page returned `200` — `/`, `/pricing`, `/signin`, `/bulk-qr-code-generator`, the four type pages,
`/blog`, `/scan` — while `/api/health` answered in 469 ms with
`database: { ok: false, detail: "unable to open database file" }`. That is the failure mode a Workers
deployment should show instead of a blank 500.

## 3. What still needs a server

Even with the fix, these features cannot work on an edge runtime without a database and storage:

| Feature | Needs |
| --- | --- |
| Accounts, sign-in, dashboard | SQLite → **D1** on Cloudflare |
| Dynamic QR redirects `/r/{code}`, scan analytics | SQLite → D1 |
| Newsletter subscribe / send / export | D1 **and** a writable store (R2) |
| Stripe checkout + webhook | Node runtime (currently dormant anyway) |

Marketing pages, the generator, scanner, bulk ZIP and all downloads are **pure client JavaScript** —
no server, no database, nothing to fail.

## 4. Three deployment options

### A. Node host — recommended today, everything works

Railway, Render, Fly.io, a VPS, or any Docker host with a persistent volume for `data/`.

```bash
npm ci && npm run build
DATABASE_URL="file:./data/easyqr.db" \
NEXT_PUBLIC_SITE_URL="https://your-domain" \
NEXTAUTH_SECRET="$(openssl rand -base64 32)" \
npm start
```

Mount a volume at `data/` so the database and outbox survive redeploys. This is the only option where
the current code runs unmodified.

### B. Cloudflare Workers for the marketing site + generator

Works today for the static surface, with degraded DB features. Requires the adapter:

```bash
npm i -D @opennextjs/cloudflare wrangler
npx opennextjs-cloudflare build      # wraps `next build`
npx opennextjs-cloudflare deploy
```

`wrangler.jsonc`:

```jsonc
{
  "name": "easyqr",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-12-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" }
}
```

Set at minimum `NEXTAUTH_SECRET` and `NEXT_PUBLIC_SITE_URL` (`wrangler secret put …`). Expect
`/`, the four type pages, `/pricing`, `/bulk`, `/scan`, `/blog` to serve, and `/dashboard`,
`/r/{code}`, `/api/newsletter*` to fail until option C.

### C. Cloudflare Workers **with D1** — the full app on the edge

The real port. `better-sqlite3`'s API is synchronous; D1's is promise-based, so this is a data-layer
rewrite, not a config change:

1. `wrangler d1 create easyqr` and bind it as `DB` in `wrangler.jsonc`.
2. Apply the existing `SCHEMA` SQL from `src/lib/db.ts` with `wrangler d1 execute easyqr --file=...`
   (D1 is SQLite, so the DDL is compatible).
3. Reimplement the repositories in `src/lib/db.ts` against the D1 binding — every method becomes
   `async`, and every caller gains an `await`. The interfaces are already isolated in that one file;
   that is the whole point of the "only DB access point" rule.
4. Replace `src/lib/outbox.ts` writes with an R2 bucket binding.
5. Newsletter: swap the file writes for R2 objects, or generate the `.eml` on demand from a route.

Budget this as a day of work, not an afternoon. Until then, a broken-database deployment is honest
about it through `/api/health` rather than showing a bare 500.

## 5. Also worth checking on any deployment

- **`NEXTAUTH_SECRET` missing** → sign-in fails with a configuration error. `/api/health` reports it.
- **`NEXT_PUBLIC_SITE_URL` unset** → canonical URLs, sitemap entries, dynamic short links and
  unsubscribe links all fall back to `http://localhost:3000`. Set it to the real origin, including
  on preview deployments.
- **`/bulk`** redirects (308) to `/bulk-qr-code-generator`; that only works where the Next server runs
  (option A or B), not on a static export.
- **`data/outbox/`** grows with every newsletter send; it is gitignored, and it is the thing to check
  first when a send "did nothing".
