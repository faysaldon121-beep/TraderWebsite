/**
 * Stripe Checkout — DORMANT BY DESIGN.
 *
 * This route does nothing unless STRIPE_SECRET_KEY and STRIPE_PRO_PRICE_ID are
 * set. With no keys it returns 503 "Payments are not configured" — never a fake
 * success and never a charge. Keeping the integration in place means enabling
 * billing later is a config change, not a rewrite.
 *
 * Note for operators: Stripe does not onboard merchants registered in Pakistan.
 * With a PK entity, use a merchant-of-record (Paddle, Lemon Squeezy) or grant
 * Pro manually via the `plan` column — see README §7.
 */
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { users } from "@/lib/db";
import { csrfCheck, rateLimit, clientIp } from "@/lib/security";

const schema = z.object({ interval: z.enum(["month", "year"]).default("month") });

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`checkout:${clientIp(req)}`, 10, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in before upgrading" }, { status: 401 });

  const stripe = stripeClient();
  const priceId = process.env.STRIPE_PRO_PRICE_ID;
  if (!stripe || !priceId) {
    // Payments are optional (phase 5). Be explicit instead of pretending to charge.
    return NextResponse.json({ error: "Payments are not configured on this deployment yet.", notConfigured: true }, { status: 503 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid interval" }, { status: 400 });

  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;
  const row = users.byId(user.id)!;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: row.stripe_customer_id || undefined,
    customer_email: row.stripe_customer_id ? undefined : row.email || undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    allow_promotion_codes: true,
    success_url: `${base}/dashboard?upgraded=1`,
    cancel_url: `${base}/pricing?canceled=1`,
    subscription_data: { metadata: { userId: user.id } },
    metadata: { userId: user.id, interval: parsed.data.interval },
  });

  return NextResponse.json({ url: session.url });
}

/** Customer portal for managing / cancelling the subscription. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const stripe = stripeClient();
  const row = users.byId(user.id)!;
  if (!stripe || !row.stripe_customer_id) return NextResponse.json({ error: "No billing account yet" }, { status: 400 });
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
  const session = await stripe.billingPortal.sessions.create({ customer: row.stripe_customer_id, return_url: `${base}/dashboard` });
  return NextResponse.json({ url: session.url });
}
