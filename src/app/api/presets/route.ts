import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { presets } from "@/lib/db";
import { csrfCheck } from "@/lib/security";

const schema = z.object({ name: z.string().min(1).max(60), style: z.record(z.unknown()) });

export async function GET(req: Request) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ presets: [] });
  return NextResponse.json({ presets: presets.list(user.id).map((p) => ({ ...p, style: JSON.parse(p.style) })) });
}

export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Sign in to save brand styles" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Name and style are required" }, { status: 400 });
  const row = presets.create(user.id, parsed.data.name, JSON.stringify(parsed.data.style));
  return NextResponse.json({ id: row.id }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  presets.delete(user.id, id);
  return NextResponse.json({ ok: true });
}
