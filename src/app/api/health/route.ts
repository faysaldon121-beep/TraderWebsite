import { NextResponse } from "next/server";
import { authSecret, authSecretConfigured } from "@/lib/secret";
import { siteUrlHasScheme } from "@/lib/site-url";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Deployment diagnostics.
 *
 * Answers "why is my deploy returning 500?" without needing log access, and
 * without exposing secrets: it reports *whether* each subsystem is available,
 * never the value. Everything is caught, so this endpoint answers 200 on a
 * runtime where the app cannot boot.
 */
type Check = { ok: boolean; detail?: string };

/** Canonical-URL capability, with the repair called out when one happened. */
function siteUrlCheck(): Check {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  const resolved = siteUrl();
  const local = resolved.startsWith("http://localhost") || resolved.startsWith("http://127.");
  if (!raw?.trim()) return { ok: false, detail: "unset (canonical links and the sitemap fall back to localhost:3000)" };
  if (local) return { ok: false, detail: `"${raw}" is not a usable absolute URL; using localhost:3000` };
  return {
    ok: true,
    detail: siteUrlHasScheme(raw) ? resolved : `${resolved} (scheme was missing, https:// assumed)`,
  };
}


/** A diagnostic that can hang is worse than no diagnostic. */
async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} did not answer within ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function checkDatabase(): Promise<Check> {
  try {
    // Dynamic import: on an edge runtime the native driver cannot be resolved,
    // and that rejection is the answer we want to report rather than a crash.
    const { db } = await import("@/lib/db");
    const row = db.prepare("SELECT 1 AS ok").get() as { ok: number } | undefined;
    return { ok: row?.ok === 1, detail: "sqlite reachable" };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message.slice(0, 300) : "unknown error" };
  }
}

async function checkFilesystem(): Promise<Check> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dir = process.env.OUTBOX_DIR || path.join(process.cwd(), "data", "outbox");
    await fs.mkdir(dir, { recursive: true });
    const probe = path.join(dir, ".health");
    await fs.writeFile(probe, "ok");
    await fs.unlink(probe);
    return { ok: true, detail: "writable" };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message.slice(0, 200) : "unknown error" };
  }
}

export async function GET() {
  const guard = async (fn: () => Promise<Check>, label: string): Promise<Check> => {
    try {
      return await withTimeout(fn(), 4000, label);
    } catch (error) {
      return { ok: false, detail: error instanceof Error ? error.message.slice(0, 200) : "timed out" };
    }
  };
  const database = await guard(checkDatabase, "database");
  const filesystem = await guard(checkFilesystem, "filesystem");

  const runtime =
    process.env.NEXT_RUNTIME ||
    (typeof (globalThis as { EdgeRuntime?: string }).EdgeRuntime !== "undefined" ? "edge" : "nodejs");

  const body = {
    app: "EasyQR",
    runtime,
    node: typeof process !== "undefined" ? process.version : null,
    checks: {
      database,
      filesystem,
      // Only needed to sign sessions and password-gate cookies, i.e. once accounts
      // or protected dynamic links are in use. A public, database-less site never
      // touches it, so this reads as a capability rather than a failure.
      authSecret: {
        ok: Boolean(authSecret),
        detail: authSecret
          ? authSecretConfigured
            ? "set"
            : "development fallback (fine for local work, never for production)"
          : "missing (accounts and password-protected links stay off)",
      },
      // Reported after normalisation: a value typed without a scheme used to
      // fail the build at `metadataBase: new URL(...)`. It now becomes https://,
      // and this says so rather than claiming everything is fine.
      siteUrl: siteUrlCheck(),
    },
    // What each failure costs the visitor, so the response is actionable.
    impact: {
      database: database.ok
        ? "accounts, dashboard, dynamic redirects and newsletter are available"
        : "static pages (generator, scanner, bulk, blog, pricing) still work; accounts, dashboard, /r/{code} redirects and newsletter cannot work without a database",
      filesystem: filesystem.ok ? "newsletter sends can be written" : "newsletter sending is unavailable on this runtime",
      authSecret: authSecret
        ? "sessions can be signed and verified, so accounts work wherever a database exists"
        : "no session can be signed or verified, so accounts stay off; the generator, export, bulk, scanner and blog are unaffected",
      siteUrl: siteUrlCheck().ok
        ? "canonical tags, the sitemap, short links and unsubscribe links point at the real domain"
        : "canonical tags, the sitemap and links in outgoing email fall back to localhost, so search engines and recipients see the wrong host",
    },
    hint: database.ok
      ? undefined
      : "Edge runtimes cannot load the native better-sqlite3 driver. Deploy with an adapter that provides Node APIs plus D1 (see docs/deploy-cloudflare.md), or host on a Node server.",
  };

  return NextResponse.json(body, { status: 200, headers: { "Cache-Control": "no-store" } });
}
