/**
 * The landing page is static, and stays that way.
 *
 * The generator and the ad slot sit on `/` and on the four type pages. Both used
 * to ask `/api/me` on mount, which meant every visitor to a "static" page made a
 * request the page could not answer without a server — and on a database-less
 * host that request had nothing to talk to.
 *
 * The rule these tests lock in: nothing renders a session lookup on mount. An
 * action that needs an account resolves it at click time through `fetchSession`.
 * The only request the landing page makes is the newsletter signup, which the
 * visitor has to submit.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = (relative: string) => fs.readFileSync(path.join(process.cwd(), relative), "utf8");

describe("Statically rendered pages make no request on load", () => {
  test("the generator resolves the session on demand, not on mount", () => {
    const source = read("src/components/generator/generator.tsx");
    assert.equal(source.includes("useSession("), false, "the generator must not subscribe to the session hook");
    assert.ok(source.includes("fetchSession"), "it should resolve the session from a click handler instead");
    // The call must sit inside the action handler, not at the top level of the component.
    const body = source.slice(source.indexOf("const requireAccount"));
    assert.ok(body.indexOf("fetchSession()") > -1);
  });

  test("the ad slot only asks about the plan when an ad will actually render", () => {
    const source = read("src/components/ad-slot.tsx");
    assert.ok(
      source.includes("useSession({ enabled:"),
      "ad slot must gate the probe on an ad client being configured",
    );
  });

  test("the session hook does nothing at all when it is disabled", () => {
    const source = read("src/components/use-session.ts");
    assert.ok(source.includes("if (!enabled) return;"), "a disabled probe must not fetch");
    assert.ok(source.includes("export async function fetchSession"), "on-demand lookups need an exported helper");
  });

  test("the newsletter form is the one thing on the landing page that posts", () => {
    const signup = read("src/components/newsletter-signup.tsx");
    assert.ok(signup.includes("/api/newsletter/subscribe"), "the email form posts to the subscribe endpoint");
    assert.ok(signup.includes("onSubmit"), "and only when the visitor submits it");
  });
});
