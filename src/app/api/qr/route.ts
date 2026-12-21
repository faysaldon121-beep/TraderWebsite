import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { qrCodes, users } from "@/lib/db";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";

const createSchema = z.object({
  name: z.string().min(1).max(80).default("Untitled QR"),
  type: z.string().min(1).max(20),
  data: z.record(z.string()).default({}),
  style: z.record(z.unknown()).default({}),
  folderId: z.string().optional(),
});

const MAX_SAVED_FREE = 200;

export async function GET(req: Request) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = qrCodes.listByUser(user.id).map((r) => ({
    id: r.id, name: r.name, type: r.type, isDynamic: !!r.is_dynamic, shortCode: r.short_code,
    destinationUrl: r.destination_url, isActive: !!r.is_active, updatedAt: r.updated_at,
  }));
  return NextResponse.json({ codes: rows });
}

export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`save:${clientIp(req)}`, 30, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Sign in to save QR codes" }, { status: 401 });
  if (users.countQr(user.id) >= MAX_SAVED_FREE) return NextResponse.json({ error: `Saved code limit reached (${MAX_SAVED_FREE})` }, { status: 403 });

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  const { name, type, data, style, folderId } = parsed.data;

  const row = qrCodes.create({
    user_id: user.id, name, type, data: JSON.stringify(data), style: JSON.stringify(style),
    is_dynamic: 0, folder_id: folderId ?? null,
  });
  return NextResponse.json({ id: row.id }, { status: 201 });
}
