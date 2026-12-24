/**
 * Every QR type the generator offers has a dedicated, indexable landing page.
 *
 * QRCode Monkey targets all of its types from one page using hash anchors
 * (#text, #wifi, …). Hash fragments are not separate URLs, so search engines
 * see one page carrying every intent at once. EasyQR instead gives each type
 * its own canonical URL with its own title, description, steps, FAQs and
 * schema — these tests keep that inventory complete and unduplicated:
 *
 * - one page file per generator type, plus the "with logo" feature page;
 * - unique <title> and a sane-length meta description on each;
 * - each page discoverable from the homepage types grid, the footer, the
 *   sitemap and the link checker, so none of them becomes an orphan;
 * - no page advertises the dormant paid tier.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { QR_TYPES } from "../src/lib/qr-data";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

/** Generator type id -> landing page path. Social is the one irregular slug. */
const TYPE_PAGES: Record<string, string> = {
  url: "/url-qr-code-generator",
  text: "/text-qr-code-generator",
  email: "/email-qr-code-generator",
  phone: "/phone-qr-code-generator",
  sms: "/sms-qr-code-generator",
  whatsapp: "/whatsapp-qr-code-generator",
  wifi: "/wifi-qr-code-generator",
  vcard: "/vcard-qr-code-generator",
  location: "/location-qr-code-generator",
  social: "/social-qr-code-generator",
  event: "/event-qr-code-generator",
  payment: "/payment-qr-code-generator",
};

/** Feature page that starts from the URL type but targets the logo intent. */
const LOGO_PAGE = "/qr-code-generator-with-logo";
const ALL_PAGES = [...Object.values(TYPE_PAGES), LOGO_PAGE];

const pageSource = (slugPath: string) =>
  read(`src/app${slugPath.replace(/^\//, "/")}/page.tsx`);

const firstMatch = (source: string, re: RegExp) => source.match(re)?.[1] ?? "";

describe("One landing page per QR type", () => {
  test("every type in the generator has a mapped landing page", () => {
    for (const t of QR_TYPES) {
      assert.ok(TYPE_PAGES[t.id], `no landing page mapped for QR type "${t.id}"`);
    }
    assert.equal(Object.keys(TYPE_PAGES).length, QR_TYPES.length, "stale mapping for a removed type");
  });

  for (const [type, slugPath] of Object.entries(TYPE_PAGES)) {
    test(`${slugPath} exists, is typed "${type}" and self-canonical`, () => {
      const source = pageSource(slugPath);
      assert.ok(source.includes(`type: "${type}"`), "page must render the generator on its own type");
      assert.ok(source.includes(`canonical: "${slugPath}"`), "page must carry its own canonical URL");
    });
  }

  test("the with-logo page is self-canonical and renders the generator", () => {
    const source = pageSource(LOGO_PAGE);
    assert.ok(source.includes(`canonical: "${LOGO_PAGE}"`));
    assert.ok(source.includes('path: "/qr-code-generator-with-logo"'), "breadcrumb must use its own path, not the URL type slug");
  });
});

describe("Landing page metadata is unique and complete", () => {
  test("no two type pages share a <title>", () => {
    const titles = ALL_PAGES.map((p) => firstMatch(pageSource(p), /title: "([^"]+)"/));
    assert.equal(new Set(titles).size, titles.length, `duplicate titles: ${titles.join(" | ")}`);
    for (const t of titles) assert.ok(t.length >= 20, `suspiciously short title: ${t}`);
  });

  test("every meta description is a readable length", () => {
    for (const p of ALL_PAGES) {
      const desc = firstMatch(pageSource(p), /description: "([^"]+)"/);
      assert.ok(desc.length >= 100 && desc.length <= 180, `${p} description is ${desc.length} chars`);
    }
  });

  test("every landing page carries the shared share image", () => {
    for (const p of ALL_PAGES) {
      assert.ok(pageSource(p).includes('"/opengraph-image"'), `${p} would share without an image`);
    }
    // Blog posts define their own openGraph too and had the same hole.
    for (const slug of ["do-qr-codes-expire", "why-wont-my-qr-code-scan", "what-a-qr-code-subscription-really-costs", "how-to-design-a-qr-code-that-scans", "static-vs-dynamic-qr-codes"]) {
      assert.ok(read(`src/app/blog/${slug}/page.mdx`).includes('"/opengraph-image"'), `blog/${slug} would share without an image`);
    }
  });

  test("no landing page sells the dormant paid tier", () => {
    for (const p of ALL_PAGES) {
      const source = pageSource(p);
      for (const phrase of ["/pricing", "Go Pro", "Upgrade"]) {
        assert.equal(source.includes(phrase), false, `${p} still mentions "${phrase}"`);
      }
    }
  });
});

describe("Every landing page is discoverable", () => {
  const surfaces: [string, string][] = [
    ["src/app/page.tsx", "the homepage types grid"],
    ["src/components/site-footer.tsx", "the footer"],
    ["src/app/sitemap.ts", "the sitemap"],
    ["scripts/check-links.mjs", "the link checker"],
  ];

  for (const [file, label] of surfaces) {
    test(`all pages are linked from ${label}`, () => {
      const source = read(file);
      for (const p of ALL_PAGES) {
        assert.ok(source.includes(`"${p}"`), `${file} (${label}) does not reference ${p}`);
      }
    });
  }

  test("type pages emit BreadcrumbList schema", () => {
    assert.ok(read("src/components/marketing/qr-type-page.tsx").includes("BreadcrumbList"));
  });
});
