/**
 * Positioning guard: the site presents EasyQR as free, with no paid tier.
 *
 * The paid tier still exists in code — `lib/plan.ts`, `/pricing`, the dormant
 * Stripe routes — so it can be switched on later without a rewrite. What must
 * not happen is the rest of the site selling it: no "Pricing" in the
 * navigation, no upgrade buttons, no plan prices in the copy, and no internal
 * link to `/pricing` that would make it discoverable or crawlable.
 *
 * `/pricing` itself stays reachable (inbound links and bookmarks keep working)
 * but is `noindex` and absent from `sitemap.xml`.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

/** Files a visitor reaches that must never mention the unlisted pricing page. */
const VISITOR_FILES = [
  "src/components/site-header.tsx",
  "src/components/site-footer.tsx",
  "src/app/page.tsx",
  "src/app/blog/page.tsx",
  "src/app/dashboard/page.tsx",
  "src/app/contact/page.tsx",
  "src/app/terms/page.tsx",
  "src/app/bulk-qr-code-generator/bulk-tool.tsx",
  "src/app/bulk-qr-code-generator/page.tsx",
  "src/components/blog/related-posts.tsx",
  "src/app/blog/what-a-qr-code-subscription-really-costs/page.mdx",
];

describe("The product is presented as free only", () => {
  for (const file of VISITOR_FILES) {
    test(`${file} does not link to /pricing`, () => {
      const source = read(file);
      assert.equal(source.includes('"/pricing"') || source.includes("(/pricing)"), false);
    });
  }

  test("the navigation has no Pricing entry", () => {
    const nav = read("src/components/site-header.tsx");
    assert.equal(nav.includes("/pricing"), false);
    assert.ok(nav.includes('label: "Blog"'), "the other destinations survive");
  });

  test("the sitemap does not advertise the unlisted page", () => {
    assert.equal(read("src/app/sitemap.ts").includes("/pricing"), false);
  });

  test("the homepage carries no plan price or upgrade pitch", () => {
    const home = read("src/app/page.tsx");
    for (const phrase of ["/pricing", "Go Pro", "Upgrade", "$6", "free plan", "Pro plan"]) {
      assert.equal(home.includes(phrase), false, `home page still mentions "${phrase}"`);
    }
  });

  test("the dashboard has no upgrade or billing button", () => {
    const dashboard = read("src/app/dashboard/page.tsx");
    for (const phrase of ["/pricing", "Upgrade", "Manage billing", "Get unlimited"]) {
      assert.equal(dashboard.includes(phrase), false, `dashboard still mentions "${phrase}"`);
    }
  });

  test("the bulk tool offers no upsell", () => {
    const bulk = read("src/app/bulk-qr-code-generator/bulk-tool.tsx");
    assert.equal(bulk.includes("Go Pro"), false);
    assert.equal(bulk.includes("/pricing"), false);
  });
});

describe("The unlisted page still behaves", () => {
  test("/pricing is reachable but kept out of search results", () => {
    const pricing = read("src/app/pricing/page.tsx");
    assert.ok(pricing.includes("robots: { index: false, follow: false }"));
    assert.ok(pricing.includes('canonical: "/pricing"'), "it still has its own canonical URL");
  });

  test("the route exists on disk, so old links do not 404", () => {
    assert.ok(fs.existsSync(path.join(process.cwd(), "src/app/pricing/page.tsx")));
  });

  test("the link checker no longer demands inbound links to it", () => {
    assert.equal(read("scripts/check-links.mjs").includes('"/pricing"'), false);
  });
});
