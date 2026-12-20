import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { getSessionUser } from "@/lib/auth";
import { qrCodes } from "@/lib/db";
import { csrfCheck } from "@/lib/security";
import { safeDestination } from "@/lib/security";

const patchSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  folderId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  destinationUrl: z.string().url().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  password: z.string().max(64).nullable().optional(),
  data: z.record(z.string()).optional(),
  style: z.record(z.unknown()).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const row = qrCodes.byId(id);
  if (!row || row.user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  const p = parsed.data;

  if (p.destinationUrl && !safeDestination(p.destinationUrl))
    return NextResponse.json({ error: "Destination must be an http(s) URL" }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (p.name !== undefined) patch.name = p.name;
  if (p.folderId !== undefined) patch.folder_id = p.folderId;
  if (p.isActive !== undefined) patch.is_active = p.isActive ? 1 : 0;
  if (p.destinationUrl !== undefined) patch.destination_url = p.destinationUrl;
  if (p.expiresAt !== undefined) patch.expires_at = p.expiresAt;
  if (p.password !== undefined) patch.password_hash = p.password ? await bcrypt.hash(p.password, 10) : null;
  if (p.data !== undefined) patch.data = JSON.stringify(p.data);
  if (p.style !== undefined) patch.style = JSON.stringify(p.style);

  const updated = qrCodes.update(id, patch);
  return NextResponse.json({ ok: true, id: updated.id });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const row = qrCodes.byId(id);
  if (!row || row.user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  qrCodes.delete(id);
  return NextResponse.json({ ok: true });
}
