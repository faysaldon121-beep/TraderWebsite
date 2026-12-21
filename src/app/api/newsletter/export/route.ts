import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { subscribers } from "@/lib/db";
import { isNewsletterAdmin, toCsv } from "@/lib/newsletter";
import { rateLimit, clientIp } from "@/lib/security";

export const runtime = "nodejs";

/** Subscriber list as CSV — admin only. */
export async function GET(req: Request) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!isNewsletterAdmin(user)) return NextResponse.json({ error: "Not your list" }, { status: 403 });
  if (!rateLimit(`nl-export:${clientIp(req)}`, 10, 60_000))
    return NextResponse.json({ error: "Slow down" }, { status: 429 });

  const rows = subscribers.list({ limit: 10_000 });
  const csv = toCsv([
    ["email", "name", "status", "source", "created_at", "unsubscribed_at"],
    ...rows.map((r) => [r.email, r.name ?? "", r.status, r.source ?? "", r.created_at, r.unsubscribed_at ?? ""]),
  ]);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="easyqr-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
