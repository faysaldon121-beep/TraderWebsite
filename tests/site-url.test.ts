/**
 * `NEXT_PUBLIC_SITE_URL` is typed by hand into a hosting dashboard, and the
 * Workers build failed with:
 *
 *   [Error: Failed to collect configuration for /_not-found]
 *   TypeError: Invalid URL
 *     input: 'easyqr.faysaldon121.workers.dev'
 *
 * because `metadataBase` is built with `new URL(...)` while pages are collected.
 * These tests pin the repaired behaviour: every shape a human types produces a
 * usable absolute origin, and the build-time `new URL()` call never throws.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { normalizeSiteUrl, siteUrlHasScheme } from "../src/lib/site-url";

const HOST = "easyqr.faysaldon121.workers.dev";

describe("normalizeSiteUrl — the value from the dashboard", () => {
  test("a bare host becomes https, which is what broke the build", () => {
    assert.equal(normalizeSiteUrl(HOST), `https://${HOST}`);
  });

  test("the build-time new URL() call never throws for that value", () => {
    assert.doesNotThrow(() => new URL(normalizeSiteUrl(HOST)));
    assert.equal(new URL(normalizeSiteUrl(HOST)).host, HOST);
  });
});

describe("normalizeSiteUrl — shapes people actually type", () => {
  const cases: [string, string, string][] = [
    ["already absolute", `https://${HOST}`, `https://${HOST}`],
    ["trailing slash", `https://${HOST}/`, `https://${HOST}`],
    ["bare host with trailing slash", `${HOST}/`, `https://${HOST}`],
    ["surrounding whitespace", `  https://${HOST}  `, `https://${HOST}`],
    ["quoted value", `"https://${HOST}"`, `https://${HOST}`],
    ["protocol relative", `//${HOST}`, `https://${HOST}`],
    ["explicit http kept", `http://${HOST}`, `http://${HOST}`],
    ["path trimmed to origin", `https://${HOST}/some/page`, `https://${HOST}`],
    ["query trimmed to origin", `https://${HOST}/?utm=x`, `https://${HOST}`],
    ["host and port", "localhost:8787", "https://localhost:8787"],
    ["custom domain with port and path", `example.com:8443/app`, "https://example.com:8443"],
  ];

  for (const [label, input, expected] of cases) {
    test(label, () => {
      assert.equal(normalizeSiteUrl(input), expected);
    });
  }
});

describe("normalizeSiteUrl — unusable values degrade instead of failing", () => {
  for (const input of [undefined, null, "", "   ", "http://", "not a url", "https://"]) {
    test(`falls back to localhost for ${JSON.stringify(input)}`, () => {
      assert.equal(normalizeSiteUrl(input as string | undefined), "http://localhost:3000");
    });
  }

  test("every fallback is still a valid absolute URL", () => {
    assert.doesNotThrow(() => new URL(normalizeSiteUrl("not a url")));
  });
});

describe("siteUrlHasScheme — tells the operator a repair happened", () => {
  test("detects a missing scheme", () => {
    assert.equal(siteUrlHasScheme(HOST), false);
    assert.equal(siteUrlHasScheme(`https://${HOST}`), true);
    assert.equal(siteUrlHasScheme(`http://${HOST}`), true);
    assert.equal(siteUrlHasScheme(undefined), false);
  });
});
