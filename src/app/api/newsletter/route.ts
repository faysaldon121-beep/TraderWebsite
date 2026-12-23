import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { newsletters, subscribers } from "@/lib/db";
import { buildEml, isNewsletterAdmin, renderEmail } from "@/lib/newsletter";
import { outboxDir, safeSlug, stamp, writeEml, writeJson } from "@/lib/outbox";
import { siteUrl } from "@/lib/site";
import { AUTHOR } from "@/lib/author";
import { rateLimit, clientIp, csrfCheck } from "@/lib/security";

export const runtime = "nodejs";

const schema = z.object({
  subject: z.string().trim().min(3, "Subject is too short").max(140, "Subject is too long"),
  body: z.string().trim().min(20, "Write at least a sentence").max(20_000, "That is longer than 20,000 characters"),
});

/** One send writes this many files; beyond it, a real provider is the right answer. */
const MAX_RECIPIENTS = 500;

/**
 * Send a broadcast.
 *
 * There is no mail provider: each recipient gets a real .eml file in the outbox
 * plus a JSON summary. Nothing is marked as delivered, because nothing was.
 */
export async function POST(req: Request) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Sign in first" }, { status: 401 });
  if (!isNewsletterAdmin(user)) return NextResponse.json({ error: "Only the list owner can send" }, { status: 403 });
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  if (!rateLimit(`nl-send:${clientIp(req)}`, 3, 600_000))
    return NextResponse.json({ error: "Three sends per ten minutes is the limit" }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Check the subject and body" }, { status: 400 });
  }

  const recipients = subscribers.list({ status: "confirmed", limit: MAX_RECIPIENTS + 1 });
  if (recipients.length === 0) return NextResponse.json({ error: "No confirmed subscribers yet" }, { status: 400 });
  if (recipients.length > MAX_RECIPIENTS) {
    return NextResponse.json(
      { error: `The file outbox is capped at ${MAX_RECIPIENTS} recipients per send. Send in batches or wire up an email provider.` },
      { status: 400 }
    );
  }

  const base = siteUrl();
  const dir = outboxDir();
  const prefix = `${stamp()}-${safeSlug(parsed.data.subject)}`;
  const record = newsletters.create(parsed.data);

  try {
    for (const [i, to] of recipients.entries()) {
      const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${to.token}`;
      const { html, text } = renderEmail({
        subject: parsed.data.subject,
        body: parsed.data.body,
        unsubscribeUrl,
        recipientEmail: to.email,
        siteUrl: base,
      });
      const eml = buildEml({
        to: to.email,
        from: `EasyQR <hello@${new URL(base).hostname}>`,
        // From stays on the project domain for deliverability; replies go to the
        // one inbox that is actually read.
        replyTo: AUTHOR.email,
        subject: parsed.data.subject,
        html,
        text,
      });
      await writeEml(dir, `${prefix}-${String(i + 1).padStart(3, "0")}-${safeSlug(to.email)}.eml`, eml);
    }
    const summaryPath = await writeJson(dir, `${prefix}-summary.json`, {
      newsletterId: record.id,
      subject: parsed.data.subject,
      sentAt: new Date().toISOString(),
      recipients: recipients.map((r) => r.email),
      deliveredBy: "file-outbox (no mail provider configured)",
    });
    newsletters.markSent(record.id, { recipientCount: recipients.length, outboxPath: summaryPath });
  } catch (error) {
    return NextResponse.json(
      { error: `Could not write the outbox: ${error instanceof Error ? error.message : "unknown error"}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, sent: recipients.length, dir, id: record.id });
}
