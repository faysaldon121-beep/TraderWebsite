/**
 * Newsletter rendering — pure functions, no filesystem, no database.
 *
 * Kept pure so the output can be asserted in tests: escaping, the unsubscribe
 * link, and the MIME structure are the parts that break silently in email.
 */

export const SITE_NAME = "EasyQR";

/** Escape for HTML text and attribute contexts. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Inline formatting only: bold, italic, links, code. Everything else stays literal. */
function inline(md: string): string {
  return escapeHtml(md)
    .replace(/`([^`]+)`/g, "<code style=\"background:#f2f0ea;padding:1px 4px;border-radius:3px;font-size:13px\">$1</code>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" style="color:#b3400a;text-decoration:underline">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>");
}

/**
 * Minimal Markdown → HTML: headings, paragraphs, unordered lists, rules.
 * Deliberately not a full parser — newsletter body copy needs five constructs,
 * and every extra one is another way to inject markup into an inbox.
 */
export function markdownToHtml(md: string): string {
  const blocks = md.replace(/\r/g, "").split(/\n{2,}/);
  return blocks
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
        const items = lines.map((l) => `<li style="margin:0 0 6px">${inline(l.replace(/^\s*[-*]\s+/, ""))}</li>`).join("");
        return `<ul style="margin:0 0 16px;padding-left:20px">${items}</ul>`;
      }
      if (/^###\s+/.test(block)) return `<h3 style="margin:24px 0 8px;font-size:17px">${inline(block.replace(/^###\s+/, ""))}</h3>`;
      if (/^##\s+/.test(block)) return `<h2 style="margin:28px 0 10px;font-size:20px">${inline(block.replace(/^##\s+/, ""))}</h2>`;
      if (/^#\s+/.test(block)) return `<h1 style="margin:0 0 12px;font-size:24px">${inline(block.replace(/^#\s+/, ""))}</h1>`;
      if (/^\s*(---|\*\*\*)\s*$/.test(block)) return '<hr style="border:0;border-top:1px solid #e5e2d9;margin:24px 0">';
      return `<p style="margin:0 0 16px;line-height:1.65">${inline(lines.join(" "))}</p>`;
    })
    .join("\n");
}

/** Plain-text alternative: strip the Markdown we support, keep the words. */
export function markdownToText(md: string): string {
  return md
    .replace(/\r/g, "")
    .replace(/^#{1,3}\s+/gm, "")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "- ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface EmailParts {
  subject: string;
  body: string;
  unsubscribeUrl: string;
  /** Shown in the footer: the address this copy was addressed to. */
  recipientEmail?: string;
  siteUrl: string;
}

export interface RenderedEmail { html: string; text: string }

/**
 * Renders the newsletter. Inline styles only — email clients strip <style>.
 * The palette matches the site (paper, ink, one accent) at email-safe sizes.
 */
export function renderEmail(parts: EmailParts): RenderedEmail {
  const content = markdownToHtml(parts.body);
  const footer = [
    parts.recipientEmail ? `You are receiving this because ${escapeHtml(parts.recipientEmail)} signed up at ${escapeHtml(parts.siteUrl)}.` : `You are receiving this because you signed up at ${escapeHtml(parts.siteUrl)}.`,
    `<a href="${escapeHtml(parts.unsubscribeUrl)}" style="color:#5e5c55">Unsubscribe in one click</a>.`,
  ].join(" ");

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(parts.subject)}</title></head>
<body style="margin:0;padding:0;background:#faf9f6;color:#16181b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(parts.subject)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf9f6;padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e2d9;border-radius:6px">
        <tr><td style="padding:20px 24px;border-bottom:1px solid #e5e2d9">
          <a href="${escapeHtml(parts.siteUrl)}" style="color:#16181b;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:20px;font-weight:600">${SITE_NAME}</a>
        </td></tr>
        <tr><td style="padding:24px">${content}</td></tr>
        <tr><td style="padding:16px 24px;border-top:1px solid #e5e2d9;font-size:12px;line-height:1.6;color:#5e5c55">${footer}</td></tr>
      </table>
      <p style="max-width:560px;margin:16px auto 0;font-size:11px;color:#7c7a72;text-align:center">${SITE_NAME} · QR codes that still work when they are printed.</p>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    markdownToText(parts.body),
    "",
    "—",
    parts.recipientEmail
      ? `You are receiving this because ${parts.recipientEmail} signed up at ${parts.siteUrl}.`
      : `You are receiving this because you signed up at ${parts.siteUrl}.`,
    `Unsubscribe: ${parts.unsubscribeUrl}`,
  ].join("\n");

  return { html, text };
}

/** RFC 2047 encoding for non-ASCII header values (subject lines with accents, em dashes…). */
export function encodeHeader(value: string): string {
  // eslint-disable-next-line no-control-regex
  return /^[\x20-\x7E]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function base64Lines(input: string): string {
  return Buffer.from(input, "utf8").toString("base64").replace(/(.{76})/g, "$1\r\n");
}

export interface EmlParts {
  to: string;
  from: string;
  /** Where a reply should land. `From` stays on the project domain for SPF/DMARC; this is the real inbox. */
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  date?: Date;
}

/**
 * Builds a complete RFC 822 message that any mail client can open.
 * Multipart/alternative (text + html), base64 parts, CRLF line endings.
 */
export function buildEml(parts: EmlParts): string {
  const boundary = "easyqr-" + Buffer.from(parts.subject + parts.to).toString("hex").slice(0, 24);
  const date = (parts.date ?? new Date()).toUTCString();
  return [
    `From: ${parts.from}`,
    ...(parts.replyTo ? [`Reply-To: ${parts.replyTo}`] : []),
    `To: ${parts.to}`,
    `Subject: ${encodeHeader(parts.subject)}`,
    `Date: ${date}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64Lines(parts.text),
    "",
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64Lines(parts.html),
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

/** RFC 4180 CSV: quote when needed, double embedded quotes. */
export function toCsv(rows: string[][]): string {
  const cell = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return rows.map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function isNewsletterAdmin(user: { email?: string | null } | null | undefined): boolean {
  if (!user?.email) return false;
  const list = (process.env.NEWSLETTER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (list.length > 0) return list.includes(user.email.toLowerCase());
  // No allowlist configured: open in development so the feature is usable,
  // closed in production so subscriber data is never exposed by default.
  return process.env.NODE_ENV !== "production";
}
