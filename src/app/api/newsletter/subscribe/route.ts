import { NextResponse } from "next/server";
import { z } from "zod";
import { subscriberStore } from "@/lib/subscribers-store";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";
import { buildEml, renderEmail } from "@/lib/newsletter";
import { outboxDir, safeSlug, stamp, writeEml } from "@/lib/outbox";
import { siteUrl } from "@/lib/site";
import { AUTHOR } from "@/lib/author";

export const runtime = "nodejs";

const schema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().max(80).optional(),
  source: z.enum(["footer", "page", "unknown"]).optional(),
});

/**
 * Public signup (single opt-in) — the one thing on the landing page that needs a
 * server.
 *
 * Storing the address is the only durable effect. Where a filesystem exists the
 * welcome message is also written to the file outbox; on an edge host it is not,
 * and the response says so rather than promising an email that was never written.
 */
export async function POST(req: Request) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`nl-subscribe:${clientIp(req)}`, 5, 60_000))
    return NextResponse.json({ error: "Too many signups from this address — try again in a minute" }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That email address does not look right" }, { status: 400 });

  const store = await subscriberStore();
  if (store.kind === "unavailable") {
    return NextResponse.json(
      {
        error: "Email signup is not configured on this deployment",
        detail:
          "This host has no database and no D1 binding, so there is nowhere to keep an address. Everything that runs in the browser still works.",
      },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

  const { email, name, source } = parsed.data;
  const result = await store.subscribe({ email, name: name ?? null, source: source ?? "page" });

  if (result.status !== "already" && store.kind === "sqlite") {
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
      replyTo: AUTHOR.email,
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

  // Same answer for new, returning and already-subscribed addresses: a different
  // message per case turns this endpoint into an email enumeration oracle.
  // Whether a welcome note exists depends on the host, and the wording follows.
  return NextResponse.json({
    ok: true,
    message:
      store.kind === "sqlite"
        ? "You are on the list. A welcome note is on its way."
        : "You are on the list.",
  });
}
