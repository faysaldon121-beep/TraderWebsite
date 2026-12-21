/**
 * Analytics must be consent-gated and must not exist without a token.
 *
 * The site previously *claimed* to run analytics while shipping none, which is
 * the wrong way round. Now the inverse is enforced: Cloudflare Web Analytics
 * loads only when (a) NEXT_PUBLIC_CF_ANALYTICS_TOKEN is set at build time and
 * (b) that visitor accepted in the cookie banner. Declining means the script is
 * never requested, not merely "not used".
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

describe("Analytics is gated on consent and on a configured token", () => {
  test("the beacon is Cloudflare Web Analytics", () => {
    const source = read("src/components/analytics.tsx");
    assert.ok(source.includes("https://static.cloudflareinsights.com/beacon.min.js"));
    assert.ok(source.includes("data-cf-beacon"));
  });

  test("nothing renders without a token", () => {
    const source = read("src/components/analytics.tsx");
    assert.ok(source.includes("process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN"));
    assert.ok(source.includes("if (!token || !accepted) return null"));
  });

  test("nothing renders without consent, and consent is re-checked live", () => {
    const source = read("src/components/analytics.tsx");
    assert.ok(source.includes("easyqr-consent-changed"), "accepting must load the beacon without a reload");
    assert.ok(source.includes("easyqr-cookie-consent"), "the stored preference is the gate");
    assert.ok(source.includes('=== "all"'), "only an explicit accept counts");
  });

  test("the consent banner announces the decision", () => {
    const banner = read("src/components/cookie-banner.tsx");
    assert.ok(banner.includes("easyqr-consent-changed"));
    assert.ok(banner.includes("Cloudflare Web Analytics"), "the banner names the processor");
  });

  test("the privacy page names what is collected and what is not", () => {
    const privacy = read("src/app/privacy/page.tsx");
    assert.ok(privacy.includes("Cloudflare Web Analytics"));
    assert.ok(privacy.includes("cookieless"));
    // The claim we had to delete: analytics that did not exist.
    assert.equal(privacy.includes("Analytics are aggregate and cookieless"), false);
  });

  test("analytics is mounted once, in the root layout", () => {
    assert.equal(read("src/app/layout.tsx").includes("<Analytics />"), true);
  });
});

describe("The funnel decisions we can support with this tooling", () => {
  test("Cloudflare Web Analytics has no custom events, so nothing pretends to fire one", () => {
    // Guards against someone adding a trackEvent() call that silently no-ops.
    const source = read("src/components/analytics.tsx");
    assert.equal(source.includes("trackEvent"), false);
    assert.equal(source.includes("cfBeacon"), false);
  });
});
