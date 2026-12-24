#!/usr/bin/env node
/**
 * Internal-link checker.
 *
 * Crawls a running easyqr server, strips sitewide chrome (<header>/<footer>) and
 * measures *contextual* links only — the ones that pass topical relevance.
 *
 * Fails (exit 1) when a page has no contextual inbound link, or when any
 * discovered internal link returns 4xx/5xx.
 *
 *   node scripts/check-links.mjs                 # against http://localhost:3000
 *   BASE=https://easyqr.app node scripts/check-links.mjs
 */
const BASE = (process.env.BASE || "http://localhost:3000").replace(/\/$/, "");

/** Pages that must be reachable through content links (not just the footer). */
const PAGES = [
  "/",
  "/bulk-qr-code-generator",
  "/scan",
  "/newsletter",
  "/blog",
  "/compare",
  "/about",
  "/wifi-qr-code-generator",
  "/vcard-qr-code-generator",
  "/whatsapp-qr-code-generator",
  "/text-qr-code-generator",
  "/email-qr-code-generator",
  "/phone-qr-code-generator",
  "/sms-qr-code-generator",
  "/location-qr-code-generator",
  "/social-qr-code-generator",
  "/event-qr-code-generator",
  "/payment-qr-code-generator",
  "/qr-code-generator-with-logo",
  "/qr-code-monkey-alternative",
  "/free-qr-code-generator-no-expiration",
  "/qr-code-business-card",
  "/url-qr-code-generator",
  "/blog/do-qr-codes-expire",
  "/blog/why-wont-my-qr-code-scan",
  "/blog/what-a-qr-code-subscription-really-costs",
  "/blog/how-to-design-a-qr-code-that-scans",
  "/blog/static-vs-dynamic-qr-codes",
];

const norm = (h) => h.replace(/\/$/, "") || "/";
const inbound = new Map(PAGES.map((p) => [p, new Set()]));
const anchorText = new Map();
const broken = [];
const missing = [];

for (const page of PAGES) {
  const res = await fetch(BASE + page);
  if (!res.ok) {
    missing.push(`${page} → HTTP ${res.status}`);
    continue;
  }
  const html = await res.text();
  const body = html.replace(/<header[\s\S]*?<\/header>/g, "").replace(/<footer[\s\S]*?<\/footer>/g, "");
  const links = [...body.matchAll(/<a[^>]+href="(\/[^"#?]*)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => ({ href: norm(m[1]), text: m[2].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 60) }))
    .filter((l) => !l.href.startsWith("/_next") && !l.href.startsWith("/api") && l.href !== page);

  for (const l of links) {
    if (!inbound.has(l.href)) inbound.set(l.href, new Set());
    inbound.get(l.href).add(page);
    if (!anchorText.has(l.href)) anchorText.set(l.href, new Set());
    if (l.text) anchorText.get(l.href).add(l.text);
  }
}

// every discovered target must resolve
for (const target of inbound.keys()) {
  const r = await fetch(BASE + target, { redirect: "manual" });
  if (r.status >= 400) broken.push(`${target} → HTTP ${r.status}`);
}

const rows = [...inbound.entries()].map(([page, from]) => ({ page, n: from.size, from: [...from] })).sort((a, b) => a.n - b.n);
const orphans = PAGES.filter((p) => (inbound.get(p)?.size ?? 0) === 0);

console.log(`\nInternal links — ${BASE}\n`);
console.log("contextual inlinks  page");
for (const r of rows) console.log(`${String(r.n).padStart(17)}  ${r.page}`);

const varied = [...anchorText.entries()].filter(([, set]) => set.size > 1).length;
console.log(`\n${rows.length} internal targets · ${varied} with varied anchor text · ${orphans.length} orphan(s)`);

if (missing.length) console.log(`\nUnreachable pages:\n  ${missing.join("\n  ")}`);
if (broken.length) console.log(`\nBroken links:\n  ${broken.join("\n  ")}`);
if (orphans.length) console.log(`\nOrphans (no contextual inbound link):\n  ${orphans.join("\n  ")}`);

if (missing.length || broken.length || orphans.length) process.exit(1);
console.log("\n✓ link graph healthy\n");
