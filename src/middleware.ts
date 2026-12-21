import { NextResponse, type NextRequest } from "next/server";

/**
 * Database-optional deployments.
 *
 * Cloudflare Workers (and any other edge runtime) cannot run SQLite: there is no
 * filesystem and no native addon support. The public product — generator, all
 * twelve QR types, PNG/JPG/SVG/PDF export, bulk ZIP, scanner, blog — runs
 * entirely in the browser, so it works there. Sessions, saved codes, dynamic
 * `/r/{code}` links, analytics and the newsletter need a database and cannot.
 *
 * Such deployments set `EASYQR_DB=off` (see `wrangler.jsonc`), and this
 * middleware turns what would be a raw 500 into an honest answer:
 *
 *   - pages  → rewrite to /database-required, which explains what is missing
 *              and what to do about it (URL is preserved, so links still work)
 *   - APIs   → 503 JSON that says the same thing in a machine-readable way
 *
 * With a real database configured the middleware does nothing at all — one
 * `NextResponse.next()` and it is out of the way.
 */
const DB_DISABLED = process.env.EASYQR_DB === "off";

/** Pages whose only purpose is reading or writing server-side state. */
const DB_PAGES = ["/dashboard", "/signin"];

/** Route handlers that need SQLite. /api/health and /api/me are deliberately absent. */
const DB_API = [
  "/api/qr",
  "/api/dynamic",
  "/api/folders",
  "/api/presets",
  "/api/newsletter",
  "/api/auth",
  "/api/checkout",
  "/api/webhook",
  "/api/report",
];

/**
 * The newsletter signup and unsubscribe endpoints are exempt: they can run on
 * D1 instead of SQLite, and they answer "not configured on this host"
 * themselves rather than being blocked here. That keeps the email form — the one
 * dynamic thing on the landing page — working wherever it can.
 */
const NEWSLETTER_PUBLIC = ["/api/newsletter/subscribe", "/api/newsletter/unsubscribe"];

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function middleware(request: NextRequest) {
  if (!DB_DISABLED) return NextResponse.next();

  const { pathname, search } = request.nextUrl;

  if (matches(pathname, "/api")) {
    if (NEWSLETTER_PUBLIC.includes(pathname)) return NextResponse.next();
    if (DB_API.some((prefix) => matches(pathname, prefix))) {
      return NextResponse.json(
        {
          ok: false,
          error: "database_unavailable",
          message:
            "This deployment has no database, so accounts, saved codes, dynamic links, analytics and the newsletter are switched off. QR generation, export and bulk ZIP work in the browser and are unaffected.",
          docs: "https://github.com/faysaldon121-beep/TraderWebsite/blob/main/docs/deploy-cloudflare.md",
        },
        { status: 503, headers: { "cache-control": "no-store" } },
      );
    }
    return NextResponse.next();
  }

  if (DB_PAGES.some((prefix) => matches(pathname, prefix))) {
    const url = request.nextUrl.clone();
    url.pathname = "/database-required";
    url.search = "";
    // Keep the original path so the page can name it and offer a way back.
    url.searchParams.set("from", `${pathname}${search}`);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/signin", "/api/:path*"],
};
