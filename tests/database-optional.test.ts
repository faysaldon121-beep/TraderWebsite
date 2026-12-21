/**
 * Database-optional deployments.
 *
 * On Cloudflare Workers there is no filesystem and no native addon, so SQLite
 * cannot exist. This suite proves the promise those deployments rely on:
 * importing the data layer never throws, queries fail with a typed error that
 * callers can catch, the session helper degrades to "signed out", and the
 * health check reports the reason instead of crashing.
 *
 * `EASYQR_DB=off` is the same switch `wrangler.jsonc` sets in production. Each
 * test file runs in its own process, so the module cache cannot leak into the
 * suites that do use SQLite.
 */
import { test, describe, before } from "node:test";
import assert from "node:assert/strict";

process.env.EASYQR_DB = "off";

type DbModule = typeof import("../src/lib/db");
type AuthModule = typeof import("../src/lib/auth");
let dbModule: DbModule;
let getSessionUser: AuthModule["getSessionUser"];

before(async () => {
  dbModule = await import("../src/lib/db");
  getSessionUser = (await import("../src/lib/auth")).getSessionUser;
});

describe("A runtime without a database", () => {
  test("importing the data layer is safe", () => {
    // The 500 this guards against happened at import time, before any request
    // logic ran — so reaching this line at all is the regression test.
    assert.equal(typeof dbModule.db, "object");
    assert.equal(typeof dbModule.isDatabaseUnavailable, "function");
  });

  test("queries throw a typed, catchable error", () => {
    assert.throws(
      () => dbModule.db.prepare("SELECT 1").get(),
      (error: unknown) => {
        assert.ok(dbModule.isDatabaseUnavailable(error));
        assert.equal((error as Error).name, "DatabaseUnavailableError");
        assert.match((error as Error).message, /EASYQR_DB=off/);
        return true;
      },
    );
  });

  test("repository helpers throw the same typed error rather than crashing the module", () => {
    assert.throws(() => dbModule.users.byEmail("someone@example.com"), /Database unavailable/);
    assert.throws(() => dbModule.qrCodes.byShortCode("abc123"), /Database unavailable/);
  });

  test("databaseStatus reports why, without throwing", () => {
    const status = dbModule.databaseStatus();
    assert.equal(status.ok, false);
    assert.match(status.detail, /EASYQR_DB=off/);
  });

  test("the session helper degrades to signed out instead of throwing", async () => {
    // No database means no session can be verified, and that is a signed-out
    // visitor — not an error page. An unreadable token is the same story.
    const request = new Request("https://example.com/api/me", {
      headers: { cookie: "next-auth.session-token=not-a-real-token" },
    });
    assert.equal(await getSessionUser(request), null);
    assert.equal(await getSessionUser(new Request("https://example.com/api/me")), null);
  });

  test("newsletter storage reports itself unavailable instead of throwing", async () => {
    // SQLite is off and there is no D1 binding here, so the email form must be
    // able to say "not configured on this deployment" rather than 500.
    const { subscriberStore } = await import("../src/lib/subscribers-store");
    const store = await subscriberStore();
    assert.equal(store.kind, "unavailable");
    await assert.rejects(() => store.subscribe({ email: "nobody@example.com" }));
  });

  test("only genuine database failures are classified as such", async () => {
    const { DatabaseUnavailableError } = dbModule;
    assert.ok(dbModule.isDatabaseUnavailable(new DatabaseUnavailableError("EASYQR_DB=off")));
    assert.equal(dbModule.isDatabaseUnavailable(new Error("Database unavailable")), false);
    assert.equal(dbModule.isDatabaseUnavailable(null), false);
  });
});
