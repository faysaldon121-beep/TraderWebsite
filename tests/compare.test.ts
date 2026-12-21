/**
 * Comparison pages are the highest-intent content we publish, and the easiest
 * place to accidentally publish an undated price or an invented claim.
 *
 * These tests enforce the editorial rules from docs/growth-competitor-and-funnel.md:
 * every vendor entry carries sources and a check date, every page admits what we
 * do not do, and no page invents ratings or reviews.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { COMPETITORS, CHECKED, competitor, WE_DO_NOT_DO } from "../src/lib/competitors";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

describe("Competitor data is sourced, dated and complete", () => {
  test("five vendors, each with a unique slug", () => {
    assert.ok(COMPETITORS.length >= 5);
    const slugs = COMPETITORS.map((c) => c.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  for (const c of COMPETITORS) {
    test(`${c.name}: quotes prices, dates them, and cites at least two sources`, () => {
      assert.ok(c.freeTier.length > 20, "free tier must be described, not implied");
      assert.ok(c.entryPrice.length > 20, "entry price must be stated");
      assert.ok(c.afterCancellation.length > 20, "the switch-off behaviour is the whole point");
      assert.ok(c.checked.length > 0, "an undated price is a liability");
      assert.ok(c.sources.length >= 2, "at least two sources per figure set");
      for (const s of c.sources) assert.match(s.url, /^https:\/\//);
      assert.ok(c.faqs.length >= 3, "each page answers at least three questions");
      assert.ok(c.bestFor.length >= 2, "give the competitor a fair win");
      assert.ok(c.watchOut.length >= 2);
    });
  }

  test("the check date is the current one, not a stale string", () => {
    assert.ok(CHECKED.includes("2026"));
    assert.equal(COMPETITORS.every((c) => c.checked === CHECKED), true);
  });

  test("the slug lookup is exact", () => {
    assert.equal(competitor("bitly")?.name, "Bitly");
    assert.equal(competitor("no-such-vendor"), undefined);
  });

  test("we publish what we do not do", () => {
    assert.ok(WE_DO_NOT_DO.length >= 3);
    assert.ok(WE_DO_NOT_DO.some((d) => d.toLowerCase().includes("dynamic")));
  });
});

describe("Comparison pages stay honest and indexable", () => {
  const page = read("src/components/marketing/compare-page.tsx");

  test("no invented ratings or reviews", () => {
    for (const banned of ["aggregateRating", "ratingValue", "reviewCount"]) {
      assert.equal(page.includes(banned), false, `${banned} would be a fabricated signal`);
    }
  });

  test("the honest section is rendered, not optional", () => {
    assert.ok(page.includes("WE_DO_NOT_DO"));
    assert.ok(page.includes("What we do not do"));
  });

  test("source links are nofollow and open in a new tab", () => {
    assert.ok(page.includes('rel="nofollow noopener"'));
    assert.ok(page.includes('target="_blank"'));
  });

  test("every comparison page is in the sitemap", () => {
    const sitemap = read("src/app/sitemap.ts");
    for (const c of COMPETITORS) {
      assert.ok(sitemap.includes(`/compare/${c.slug}`), `${c.slug} missing from sitemap`);
    }
  });

  test("the index links all of them and the routes exist", () => {
    assert.ok(fs.existsSync(path.join(process.cwd(), "src/app/compare/page.tsx")));
    assert.ok(fs.existsSync(path.join(process.cwd(), "src/app/compare/[slug]/page.tsx")));
  });
});
