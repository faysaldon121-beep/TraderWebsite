import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { databaseStatus, qrCodes, scans } from "@/lib/db";
import { authSecret } from "@/lib/secret";

// Node runtime: better-sqlite3 + bcrypt are native modules. On Vercel with a
// Postgres driver adapter this handler can move to the Edge runtime unchanged.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieName = (code: string) => `easyqr_pw_${code}`;

/**
 * Signed gate cookie so an unlocked code stays unlocked without storing the password.
 * Takes the secret explicitly: without one there is nothing safe to sign with, and
 * the caller must refuse rather than mint a token anyone could reproduce.
 */
function gateToken(code: string, passwordHash: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(`${code}:${passwordHash}`).digest("hex").slice(0, 32);
}
function ipHash(ip: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

function parseUA(ua: string) {
  const device = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iOS/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "Other";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) && !/Chrome/.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "Other";
  return { device, os, browser };
}

function page(status: number, title: string, message: string, extra = "") {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · EasyQR</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fafafa;color:#18181b;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:24px}
.card{max-width:420px;width:100%;background:#fff;border:1px solid #e4e4e7;border-radius:20px;padding:32px;box-shadow:0 1px 2px rgba(0,0,0,.04);text-align:center}
.logo{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#7c3aed;color:#fff;font-weight:800;font-size:18px;margin-bottom:16px}
h1{font-size:20px;margin:0 0 8px}p{color:#52525b;font-size:14px;line-height:1.6;margin:0 0 20px}
a.btn,button.btn{display:inline-block;background:#7c3aed;color:#fff;text-decoration:none;border:0;border-radius:12px;padding:10px 18px;font-weight:600;font-size:14px;cursor:pointer;width:100%}
input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d4d4d8;border-radius:10px;font-size:14px;margin-bottom:12px}
.err{color:#b91c1c;font-size:13px;margin:-4px 0 12px}
@media(prefers-color-scheme:dark){body{background:#09090b;color:#fafafa}.card{background:#18181b;border-color:#27272a}p{color:#a1a1aa}input{background:#09090b;color:#fafafa;border-color:#3f3f46}}
</style></head><body><div class="card"><div class="logo">S</div><h1>${title}</h1><p>${message}</p>${extra}<a class="btn" href="/">Make your own free QR code</a></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } }
  );
}

function unlockPage(code: string, error = "") {
  return page(
    401,
    "This link is protected",
    "Enter the password to continue to the destination.",
    `${error ? `<p class="err">${error}</p>` : ""}
     <form method="post" action="/r/${encodeURIComponent(code)}">
       <input type="password" name="password" placeholder="Password" required autofocus aria-label="Password">
       <button class="btn" type="submit">Unlock</button>
     </form>`
  );
}

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  // No database on this host? Say so plainly instead of throwing a 500 at someone
  // who just scanned a printed code.
  if (!databaseStatus().ok) {
    return page(
      503,
      "This link is unavailable",
      "The site running this short link has no database at the moment, so the destination cannot be looked up. The printed code itself is fine — try again later."
    );
  }

  const row = qrCodes.byShortCode(code);

  if (!row || !row.is_dynamic) return page(404, "Link not found", "This short link doesn’t exist. Check the QR code or contact whoever printed it.");
  if (!row.is_active) return page(410, "Link disabled", "The owner has turned this QR code off. Nothing was recorded.");
  if (row.expires_at && new Date(row.expires_at).getTime() < Date.now())
    return page(410, "Link expired", "This QR code reached its expiry date and no longer redirects.");
  if (!row.destination_url) return page(500, "Link misconfigured", "This QR code has no destination yet. The owner needs to set one.");

  if (row.password_hash) {
    if (!authSecret) {
      return page(
        503,
        "This link is unavailable",
        "The site running this short link is missing its signing secret, so password-protected codes cannot be verified right now."
      );
    }
    const cookie = req.headers.get("cookie")?.match(new RegExp(`${cookieName(code)}=([a-f0-9]+)`))?.[1];
    if (cookie !== gateToken(code, row.password_hash, authSecret)) return unlockPage(code);
  }

  // Privacy: honour Do Not Track / Global Privacy Control.
  const dnt = req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1";
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  try {
    const ua = parseUA(req.headers.get("user-agent") || "");
    scans.record({
      qr_id: row.id,
      country: dnt ? null : req.headers.get("x-vercel-ip-country") || null,
      city: dnt ? null : decodeURIComponent(req.headers.get("x-vercel-ip-city") || "") || null,
      device: dnt ? null : ua.device,
      os: dnt ? null : ua.os,
      browser: dnt ? null : ua.browser,
      // Analytics degrade quietly rather than blocking the redirect: no secret, no hash.
      ip_hash: dnt || !ip || !authSecret ? null : ipHash(ip, authSecret),
    });
  } catch {
    // Analytics must never break the redirect.
  }

  return NextResponse.redirect(row.destination_url, {
    status: 302,
    headers: { "cache-control": "no-store", "referrer-policy": "no-referrer" },
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  // No database on this host? Say so plainly instead of throwing a 500 at someone
  // who just scanned a printed code.
  if (!databaseStatus().ok) {
    return page(
      503,
      "This link is unavailable",
      "The site running this short link has no database at the moment, so the destination cannot be looked up. The printed code itself is fine — try again later."
    );
  }

  const row = qrCodes.byShortCode(code);
  if (!row || !row.is_dynamic || !row.password_hash) return page(404, "Link not found", "This short link doesn’t exist.");

  if (!authSecret) {
    return page(503, "This link is unavailable", "The site running this short link is missing its signing secret, so the password gate cannot be used right now.");
  }

  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") || "");
  if (!(await bcrypt.compare(password, row.password_hash))) return unlockPage(code, "Wrong password, try again.");

  // Redirect back to the short link on the public origin (never the internal bind address).
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;
  const res = NextResponse.redirect(new URL(`/r/${code}`, origin), 302);
  res.cookies.set(cookieName(code), gateToken(code, row.password_hash, authSecret), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: `/r/${code}`, maxAge: 60 * 60 * 12,
  });
  return res;
}
