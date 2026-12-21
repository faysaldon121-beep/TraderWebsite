import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { getSessionUser } from "@/lib/auth";
import { qrCodes, users } from "@/lib/db";
import { LIMITS } from "@/lib/plan";
import { rateLimit, clientIp, csrfCheck, safeDestination } from "@/lib/security";
import { generateShortCode } from "@/lib/shortcode";

const schema = z.object({
  name: z.string().min(1).max(80).default("Dynamic link"),
  type: z.literal("url").default("url"),
  data: z.record(z.string()).default({}),
  style: z.record(z.unknown()).default({}),
  destinationUrl: z.string().url(),
  expiresAt: z.string().datetime().optional(),
  password: z.string().min(4).max(64).optional(),
});

export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`dyn:${clientIp(req)}`, 10, 60_000)) return NextResponse.json({ error: "Too many requests, slow down" }, { status: 429 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Sign in to create dynamic QR codes" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  const { name, type, data, style, destinationUrl, expiresAt, password } = parsed.data;

  // Only http(s) destinations — blocks javascript:, data:, file: etc.
  if (!safeDestination(destinationUrl)) return NextResponse.json({ error: "Destination must start with http:// or https://" }, { status: 400 });
  if (expiresAt && new Date(expiresAt) <= new Date()) return NextResponse.json({ error: "Expiry date must be in the future" }, { status: 400 });

  // Server-side plan enforcement.
  const limit = LIMITS[user.plan].dynamic;
  if (users.countQr(user.id, true) >= limit)
    return NextResponse.json({ error: `Your ${user.plan} plan allows ${limit} dynamic QR codes. Upgrade to Pro for unlimited.`, upgrade: true }, { status: 403 });

  let shortCode = generateShortCode();
  for (let i = 0; qrCodes.shortCodeExists(shortCode); i++) {
    if (i > 10) return NextResponse.json({ error: "Could not allocate a link, please retry" }, { status: 500 });
    shortCode = generateShortCode(8);
  }

  const row = qrCodes.create({
    user_id: user.id, name, type, data: JSON.stringify({ ...data, url: destinationUrl }),
    style: JSON.stringify(style), is_dynamic: 1, short_code: shortCode,
    destination_url: destinationUrl, expires_at: expiresAt ?? null,
    password_hash: password ? await bcrypt.hash(password, 10) : null,
  });

  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;
  return NextResponse.json({ id: row.id, shortCode, shortUrl: `${base}/r/${shortCode}` }, { status: 201 });
}
