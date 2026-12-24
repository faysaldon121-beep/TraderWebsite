/**
 * The three "winning keyword" pages from our measured research
 * (docs/seo/keywords.csv): the QR Code Monkey alternative cluster
 * (49.5K + 22.2K + 11K/mo at KD 1–9), the no-expiration objection cluster
 * (autocomplete-measured, low KD), and qr code business card
 * (9.9K/mo, KD 19). These tests keep them indexable, discoverable and
 * free of any dormant-tier sales language.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

const PAGES = [
  "/qr-code-monkey-alternative",
  "/free-qr-code-generator-no-expiration",
  "/qr-code-business-card",
] as const;

const source = (p: string) => read(`src/app${p}/page.tsx`);
const first = (s: string, re: RegExp) => s.match(re)?.[1] ?? "";

describe("Winning-keyword pages exist and are indexable", () => {
  for (const p of PAGES) {
    test(`${p} exists, self-canonical, with share image`, () => {
      const s = source(p);
      const selfCanonical = s.includes(`canonical: "${p}"`) || s.includes(`const PATH = "${p}"`);
      assert.ok(selfCanonical, "must carry its own canonical");
      assert.ok(s.includes('"/opengraph-image"'), "must carry the shared share image");
    });
  }

  test("titles are unique and descriptions are sane lengths", () => {
    const titles = PAGES.map((p) => first(source(p), /title: "([^"]+)"/).replace(/^(TITLE|const TITLE = )/, ""));
    const raw = PAGES.map((p) => source(p));
    const found = raw.map((s) => s.match(/title: "([^"]+)"/)?.[1] ?? s.match(/const TITLE = "([^"]+)"/)?.[1] ?? "");
    assert.equal(new Set(found).size, found.length, `duplicate titles ${found.join(" | ")}`);
    for (const p of PAGES) {
      const s = source(p);
      const desc = s.match(/description: "([^"]+)"/)?.[1] ?? s.match(/const DESC =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
      assert.ok(desc.length >= 100 && desc.length <= 180, `${p} description ${desc.length} chars`);
    }
    assert.ok(titles.length === 3);
  });

  test("bespoke pages embed the generator and emit FAQ + breadcrumb schema", () => {
    for (const p of ["/qr-code-monkey-alternative", "/free-qr-code-generator-no-expiration"]) {
      const s = source(p);
      assert.ok(s.includes("components/generator/generator"), `${p} must embed the working generator`);
      assert.ok(s.includes("FAQPage") && s.includes("BreadcrumbList"), `${p} missing schema`);
    }
  });

  test("business card page reuses the vCard generator with its own path", () => {
    const s = source("/qr-code-business-card");
    assert.ok(s.includes("QrTypePage"));
    assert.ok(s.includes('type: "vcard"'));
    assert.ok(s.includes('path: "/qr-code-business-card"'));
  });

  test("no page sells the dormant paid tier", () => {
    for (const p of PAGES) {
      const s = source(p);
      for (const phrase of ["/pricing", "Go Pro", "Upgrade"]) {
        assert.equal(s.includes(phrase), false, `${p} mentions "${phrase}"`);
      }
    }
  });
});

describe("Winning-keyword pages are discoverable", () => {
  test("sitemap, link checker and footer reference all three", () => {
    for (const [file, label] of [
      ["src/app/sitemap.ts", "sitemap"],
      ["scripts/check-links.mjs", "link checker"],
      ["src/components/site-footer.tsx", "footer"],
    ] as const) {
      const s = read(file);
      for (const p of PAGES) assert.ok(s.includes(`"${p}"`), `${label} missing ${p}`);
    }
  });

  test("each page has a contextual inbound link from a crawled page", () => {
    assert.ok(read("src/app/page.tsx").includes('"/qr-code-monkey-alternative"'), "homepage must link the alternative page");
    assert.ok(
      read("src/app/blog/do-qr-codes-expire/page.mdx").includes("(/free-qr-code-generator-no-expiration)"),
      "expiry guide must link the no-expiration page",
    );
    assert.ok(read("src/app/vcard-qr-code-generator/page.tsx").includes('"/qr-code-business-card"'), "vCard page must link the business-card page");
  });

  test("keyword map marks these targets as existing, not missing", () => {
    const csv = read("docs/seo/keywords.csv");
    for (const p of PAGES) {
      for (const line of csv.split("\n").filter((l) => l.includes(p))) {
        assert.equal(line.includes(",missing,"), false, `still missing in keywords.csv: ${line.slice(0, 60)}`);
      }
    }
  });
});
