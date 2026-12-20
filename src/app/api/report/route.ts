import { NextResponse } from "next/server";
import { z } from "zod";
import { reports } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";

const schema = z.object({
  url: z.string().max(500).optional(),
  qrCodeId: z.string().max(40).optional(),
  reason: z.string().min(5).max(1000),
});

/** Abuse report for a dynamic destination (spam, phishing, malware…). */
export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`report:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "Too many reports" }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please describe the problem (5+ characters)" }, { status: 400 });
  const user = await getSessionUser(req);
  reports.create({ ...parsed.data, userId: user?.id ?? null });
  return NextResponse.json({ ok: true });
}
