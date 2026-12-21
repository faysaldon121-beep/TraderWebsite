import { NextResponse } from "next/server";
import { z } from "zod";
import { subscribers } from "@/lib/db";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";

export const runtime = "nodejs";

const schema = z.object({ token: z.string().trim().min(10).max(64) });

/** One-click unsubscribe. Idempotent by design; never reveals whether the token existed. */
export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`nl-unsub:${clientIp(req)}`, 10, 60_000))
    return NextResponse.json({ error: "Too many attempts — try again in a minute" }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "This unsubscribe link is incomplete" }, { status: 400 });

  subscribers.unsubscribeByToken(parsed.data.token);
  return NextResponse.json({ ok: true, message: "You have been removed from the list." });
}
