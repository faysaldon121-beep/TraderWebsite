import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { users } from "@/lib/db";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";

const schema = z.object({
  name: z.string().min(1).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`register:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "Too many attempts, try again later" }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
  const { name, email, password } = parsed.data;
  if (users.byEmail(email)) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  const hash = await bcrypt.hash(password, 10);
  const user = users.create({ name, email, passwordHash: hash });
  return NextResponse.json({ id: user.id, email: user.email });
}
