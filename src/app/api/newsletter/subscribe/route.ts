import { NextResponse } from "next/server";
import { z } from "zod";
import { subscribers } from "@/lib/db";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";
import { buildEml, renderEmail } from "@/lib/newsletter";
import { outboxDir, safeSlug, stamp, writeEml } from "@/lib/outbox";
import { siteUrl } from "@/lib/site";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().max(80).optional(),
  source: z.enum(["footer", "page", "unknown"]).optional(),
});

/**
 * Public signup (single opt-in).
 *
 * Storing the address is the only durable effect; the welcome message goes to
 * the file outbox, and a failure to write it never fails the signup.
 */
export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`nl-subscribe:${clientIp(req)}`, 5, 60_000))
    return NextResponse.json({ error: "Too many signups from this address — try again in a minute" }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That email address does not look right" }, { status: 400 });

  const { email, name, source } = parsed.data;
  const result = subscribers.subscribe({ email, name: name ?? null, source: source ?? "page" });

  if (result.status !== "already") {
    const base = siteUrl();
    const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${result.subscriber.token}`;
    const { html, text } = renderEmail({
      subject: "You are on the EasyQR list",
      body: `Thanks for signing up.

We send one short letter when there is something worth printing: new QR types, print tests, and the occasional teardown of a QR feature that does not survive contact with reality.

Nothing else. No drip sequence, no sponsored slots, no "just checking in".`,
      unsubscribeUrl,
      recipientEmail: result.subscriber.email,
      siteUrl: base,
    });
    const eml = buildEml({
      to: result.subscriber.email,
      from: `EasyQR <hello@${new URL(base).hostname}>`,
      subject: "You are on the EasyQR list",
      html,
      text,
    });
    // Best-effort: a read-only filesystem must not look like a failed signup.
    try {
      await writeEml(outboxDir(), `${stamp()}-welcome-${safeSlug(email)}.eml`, eml);
    } catch {
      console.warn("[newsletter] could not write welcome email to the outbox");
    }
  }

  // The response is deliberately identical for new, returning and already-subscribed
  // addresses: a different message per case turns this endpoint into an email
  // enumeration oracle. `status` stays server-side.
  return NextResponse.json({
    ok: true,
    message: "You are on the list. A welcome note is on its way.",
  });
}
