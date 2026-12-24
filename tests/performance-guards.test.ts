/**
 * Guards bought with a PageSpeed Insights run (24 Dec 2026, mobile):
 * Performance 97 but LCP / TBT reported as `NO_LCP`, one non-composited
 * animation (the autofocused URL input), legacy-JS waste of 11 KiB, and a
 * single 10.7 KiB render-blocking stylesheet.
 *
 * Root causes fixed and locked in here:
 * - First fields carried `autoFocus`: focusing on mount scrolled the hero
 *   out of the viewport during Lighthouse's LCP window (no LCP recorded)
 *   and animated the focus ring (border/outline colours = non-composited).
 * - The QR preview skeleton pulsed forever and was replaced mid-load.
 * - No browserslist: SWC/LightningCSS downlevelled to Next's built-in
 *   defaults. (Next also bundles guarded runtime polyfill shims for
 *   Array.prototype.at, Object.hasOwn, … unconditionally — those bytes
 *   no-op on modern browsers, are unscored, and browserslist cannot
 *   remove them; the browserslist stops the *transpilation* waste.)
 * - App CSS was an external render-blocking request; inlineCss inlines it.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

describe("Load-time behaviour stays out of Lighthouse's way", () => {
  test("no generator field auto-focuses on mount", () => {
    const forms = read("src/components/generator/type-forms.tsx");
    // Attribute-shaped matches only: the comment above the form explains the
    // rule using the same word.
    assert.equal(/\bautoFocus\s*(\/>|})/.test(forms), false, "autoFocus scrolls the H1 away on mobile and breaks LCP observation");
  });

  test("the QR preview placeholder does not animate", () => {
    const generator = read("src/components/generator/generator.tsx");
    assert.equal(generator.includes("animate-pulse"), false, "an infinite pulse replaced mid-load disturbs LCP");
  });
});

describe("Build targets modern browsers only", () => {
  test("browserslist covers the APIs Lighthouse flagged as legacy", () => {
    const pkg = JSON.parse(read("package.json")) as { browserslist?: string[] };
    assert.ok(Array.isArray(pkg.browserslist), "package.json must declare browserslist");
    const joined = pkg.browserslist.join(" ");
    // Safari 15.4 is the first with Array.prototype.at + Object.hasOwn.
    assert.ok(joined.includes("safari >= 15.4"), joined);
    assert.ok(joined.includes("chrome >="), joined);
    assert.ok(joined.includes("firefox >="), joined);
  });

  test("app CSS is inlined instead of render-blocking", () => {
    assert.ok(read("next.config.mjs").includes("inlineCss: true"));
  });
});
