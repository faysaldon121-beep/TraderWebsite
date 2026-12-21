import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { users } from "@/lib/db";
import { LIMITS, planOf } from "@/lib/plan";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ signedIn: false, plan: "free", limits: LIMITS.free });
  const plan = planOf(user.plan);
  return NextResponse.json({
    signedIn: true,
    id: user.id,
    email: user.email,
    name: user.name,
    plan,
    limits: LIMITS[plan],
    usage: { dynamic: users.countQr(user.id, true) },
  });
}
