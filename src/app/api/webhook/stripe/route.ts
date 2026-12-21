import { NextResponse } from "next/server";
import Stripe from "stripe";
import { subscriptions, users } from "@/lib/db";

export const runtime = "nodejs";

/**
 * Stripe webhook: the single source of truth for plan state.
 * Dormant until STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET are configured; with
 * no keys it returns 503 and no subscription state can change.
 */
export async function POST(req: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });

  const stripe = new Stripe(key);
  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      const userId = s.metadata?.userId as string | undefined;
      if (userId) {
        users.setPlan(userId, "pro", typeof s.customer === "string" ? s.customer : null);
        subscriptions.upsert(userId, "active", typeof s.subscription === "string" ? s.subscription : null);
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = sub.metadata?.userId;
      if (userId) {
        const active = sub.status === "active" || sub.status === "trialing";
        users.setPlan(userId, active ? "pro" : "free");
        const periodEnd = (sub.items?.data?.[0] as { current_period_end?: number } | undefined)?.current_period_end;
        subscriptions.upsert(userId, sub.status, sub.id, periodEnd ? new Date(periodEnd * 1000).toISOString() : null);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
