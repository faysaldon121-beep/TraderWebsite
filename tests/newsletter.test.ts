/**
 * Newsletter: rendering, MIME packaging, CSV export, and the subscriber
 * lifecycle against a real SQLite file.
 *
 * The database is a separate file per test run (the db module reads
 * DATABASE_URL at import time, hence the dynamic import in before()).
 */
import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DB_FILE = "data/test-newsletter.db";
for (const f of [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`]) { try { fs.unlinkSync(f); } catch { /* fresh start */ } }
process.env.DATABASE_URL = `file:./${DB_FILE}`;

type DbModule = typeof import("../src/lib/db");
type NewsletterModule = typeof import("../src/lib/newsletter");
let subscribers: DbModule["subscribers"];
let newsletters: DbModule["newsletters"];
let renderEmail: NewsletterModule["renderEmail"];
let buildEml: NewsletterModule["buildEml"];
let toCsv: NewsletterModule["toCsv"];
let markdownToHtml: NewsletterModule["markdownToHtml"];
let markdownToText: NewsletterModule["markdownToText"];
let encodeHeader: NewsletterModule["encodeHeader"];
let db: DbModule["db"];

let outboxDirPath: string;

before(async () => {
  ({ subscribers, newsletters, db } = await import("../src/lib/db"));
  ({ renderEmail, buildEml, toCsv, markdownToHtml, markdownToText, encodeHeader } = await import("../src/lib/newsletter"));
  outboxDirPath = fs.mkdtempSync(path.join(os.tmpdir(), "easyqr-outbox-"));
});

after(() => {
  for (const f of [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`]) { try { fs.unlinkSync(f); } catch { /* already gone */ } }
  fs.rmSync(outboxDirPath, { recursive: true, force: true });
});

const BASE = "https://easyqr.test";

describe("Markdown → email HTML", () => {
  test("escapes HTML so a body cannot inject markup", () => {
    const html = markdownToHtml('Hello <script>alert("x")</script> & <img src=x onerror=alert(1)>');
    assert.ok(!html.includes("<script"), "script tag survived");
    assert.ok(!html.includes("<img"), "img tag survived");
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("&amp;"));
  });

  test("supports the five constructs the composer offers", () => {
    const html = markdownToHtml("## Heading\n\nA **bold** and *italic* line.\n\n- one\n- two");
    assert.ok(html.includes("<h2"));
    assert.ok(html.includes("<strong>bold</strong>"));
    assert.ok(html.includes("<em>italic</em>"));
    assert.equal((html.match(/<li/g) ?? []).length, 2);
  });

  test("only linkifies http(s) urls", () => {
    const html = markdownToHtml("[bad](javascript:alert(1)) [good](https://example.com)");
    // The javascript: text may survive as inert copy, but it must never become an href.
    assert.ok(!/href="[^"]*javascript:/i.test(html), "javascript: url reached an href");
    assert.ok(!/<a [^>]*>[^<]*bad/i.test(html), "javascript: url was turned into a link");
    assert.ok(html.includes('href="https://example.com"'));
  });

  test("text version keeps the words and drops the markup", () => {
    const text = markdownToText("## Title\n\nA **bold** claim with [a link](https://example.com).\n\n- item");
    assert.ok(!text.includes("##"));
    assert.ok(!text.includes("**"));
    assert.ok(text.includes("A bold claim with a link (https://example.com)."));
  });
});

describe("Email rendering", () => {
  test("includes a per-recipient unsubscribe link and the recipient address", () => {
    const { html, text } = renderEmail({
      subject: "Print test results",
      body: "We printed 400 codes.",
      unsubscribeUrl: `${BASE}/newsletter/unsubscribe?token=abc123`,
      recipientEmail: "reader@example.com",
      siteUrl: BASE,
    });
    assert.ok(html.includes(`${BASE}/newsletter/unsubscribe?token=abc123`));
    assert.ok(html.includes("reader@example.com"));
    assert.ok(text.includes("Unsubscribe: " + `${BASE}/newsletter/unsubscribe?token=abc123`));
  });

  test("uses inline styles only (email clients strip <style>)", () => {
    const { html } = renderEmail({ subject: "s", body: "b", unsubscribeUrl: `${BASE}/u`, siteUrl: BASE });
    assert.ok(!html.includes("<style"));
    assert.ok(html.includes("style=\""));
  });
});

describe("MIME packaging", () => {
  test("builds a multipart message whose parts decode back to the originals", () => {
    const html = '<p>Hello <strong>world</strong></p>';
    const text = "Hello world";
    const eml = buildEml({ to: "a@b.co", from: "EasyQR <hello@easyqr.test>", subject: "A subject", html, text });

    // A reply to a newsletter has to reach a human: From stays on the project
    // domain (SPF/DMARC), Reply-To carries the monitored inbox.
    const withReply = buildEml({ to: "a@b.co", from: "EasyQR <hello@easyqr.test>", replyTo: "owner@example.test", subject: "A subject", html, text });
    assert.match(withReply, /\r\nReply-To: owner@example\.test\r\n/);
    assert.equal(withReply.split("\r\n").find((l: string) => l.startsWith("Reply-To:")), "Reply-To: owner@example.test");
    assert.equal(eml.includes("Reply-To:"), false, "no Reply-To unless one is passed");

    assert.match(eml, /^From: EasyQR <hello@easyqr\.test>\r\nTo: a@b\.co\r\nSubject: A subject\r\n/);
    assert.match(eml, /Content-Type: multipart\/alternative; boundary="([^"]+)"/);
    assert.match(eml, /MIME-Version: 1\.0/);

    const decoded = [...eml.matchAll(/Content-Transfer-Encoding: base64\r\n\r\n([\s\S]*?)\r\n\r\n--/g)]
      .map((m) => Buffer.from(m[1].replace(/\r\n/g, ""), "base64").toString("utf8"));
    assert.deepEqual(decoded, [text, html]);
  });

  test("encodes non-ASCII subjects as RFC 2047", () => {
    assert.equal(encodeHeader("Plain subject"), "Plain subject");
    const encoded = encodeHeader("Café — 60 % scans");
    assert.match(encoded, /^=\?UTF-8\?B\?/);
    const body = encoded.replace(/^=\?UTF-8\?B\?/, "").replace(/\?=$/, "");
    assert.equal(Buffer.from(body, "base64").toString("utf8"), "Café — 60 % scans");
  });

  test("subjects with CRLF cannot inject headers", () => {
    const eml = buildEml({ to: "a@b.co", from: "x@y.z", subject: "Hi\r\nBcc: victim@example.com", html: "h", text: "t" });
    const headerBlock = eml.split("\r\n\r\n")[0];
    assert.ok(!/^Bcc:/m.test(headerBlock), "header injection succeeded");
    assert.ok(/^Bcc: victim@example\.com/.test(encodeHeader("Hi\r\nBcc: victim@example.com")) === false);
  });
});

describe("CSV export", () => {
  test("quotes commas, quotes and newlines per RFC 4180", () => {
    const csv = toCsv([["email", "name"], ["a@b.co", 'Smith, "Jo"'], ["c@d.co", "line\nbreak"]]);
    assert.equal(csv, 'email,name\r\na@b.co,"Smith, ""Jo"""\r\nc@d.co,"line\nbreak"\r\n');
  });
});

describe("Subscriber lifecycle", () => {
  test("stores an address once, lowercased", () => {
    const first = subscribers.subscribe({ email: "  Reader@Example.COM ", source: "footer" });
    assert.equal(first.status, "created");
    assert.equal(first.subscriber.email, "reader@example.com");
    assert.equal(first.subscriber.status, "confirmed");
    assert.ok(first.subscriber.token.length >= 20, "token should be unguessable");
  });

  test("signing up twice does not duplicate and reports 'already'", () => {
    const again = subscribers.subscribe({ email: "reader@example.com" });
    assert.equal(again.status, "already");
    assert.equal(subscribers.counts().total, 1);
  });

  test("a token unsubscribes, and the address can come back", () => {
    const { subscriber } = subscribers.subscribe({ email: "leave@example.com" });
    const removed = subscribers.unsubscribeByToken(subscriber.token);
    assert.equal(removed?.status, "unsubscribed");
    assert.ok(removed?.unsubscribed_at);

    // idempotent
    assert.equal(subscribers.unsubscribeByToken(subscriber.token)?.status, "unsubscribed");

    const back = subscribers.subscribe({ email: "leave@example.com" });
    assert.equal(back.status, "resubscribed");
    assert.equal(back.subscriber.status, "confirmed");
    assert.equal(back.subscriber.unsubscribed_at, null);
  });

  test("unknown tokens are ignored, not thrown", () => {
    assert.equal(subscribers.unsubscribeByToken("not-a-real-token"), undefined);
  });

  test("only confirmed addresses are listed for sending", () => {
    subscribers.subscribe({ email: "gone@example.com" });
    const gone = subscribers.byEmail("gone@example.com")!;
    subscribers.unsubscribeByToken(gone.token);
    const confirmed = subscribers.list({ status: "confirmed" }).map((s) => s.email);
    assert.ok(!confirmed.includes("gone@example.com"));
    assert.ok(confirmed.includes("reader@example.com"));
  });

  test("counts add up", () => {
    const c = subscribers.counts();
    assert.equal(c.total, c.confirmed + c.unsubscribed);
  });
});

describe("Newsletter records", () => {
  test("a created letter starts unsent, then records its send", () => {
    const row = newsletters.create({ subject: "Hello", body: "Body text long enough to be real." });
    assert.equal(row.sent_at, null);
    assert.equal(row.recipient_count, 0);

    newsletters.markSent(row.id, { recipientCount: 3, outboxPath: `${outboxDirPath}/summary.json` });
    const after = newsletters.byId(row.id)!;
    assert.ok(after.sent_at);
    assert.equal(after.recipient_count, 3);
    assert.equal(newsletters.list(1)[0].id, row.id);
  });

  test("the table survives a schema re-run (CREATE TABLE IF NOT EXISTS)", () => {
    db.exec("CREATE TABLE IF NOT EXISTS Newsletter (id TEXT PRIMARY KEY)");
    assert.ok(newsletters.byId(newsletters.create({ subject: "Again", body: "Still here." }).id));
  });
});
