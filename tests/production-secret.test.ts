/**
 * A production host with no signing secret must fail closed.
 *
 * The previous code fell back to a fixed string, which meant a deployment that
 * forgot NEXTAUTH_SECRET still "worked" — with a signing key anyone can read in
 * the repository. That is worse than failing: nothing looks wrong until someone
 * mints their own session token.
 *
 * Now: local development and tests keep a fallback so a fresh clone runs with no
 * configuration, production gets `undefined`, sign-in errors loudly, session
 * lookups return "signed out" instead of throwing, and /api/health says why.
 */
import { test, describe, before } from "node:test";
import assert from "node:assert/strict";

// Stand in for a production Worker: no secrets in the environment.
// (Cast: @types/node marks NODE_ENV readonly, but a test process may set it.)
(process.env as Record<string, string | undefined>).NODE_ENV = "production";
delete process.env.NEXTAUTH_SECRET;
delete process.env.AUTH_SECRET;
process.env.EASYQR_DB = "off";

type SecretModule = typeof import("../src/lib/secret");
type AuthModule = typeof import("../src/lib/auth");
let secrets: SecretModule;
let auth: AuthModule;

before(async () => {
  secrets = await import("../src/lib/secret");
  auth = await import("../src/lib/auth");
});

describe("Production without a signing secret", () => {
  test("there is no shared fallback to sign with", () => {
    assert.equal(secrets.authSecret, undefined);
    assert.equal(secrets.authSecretConfigured, false);
  });

  test("NextAuth is handed no secret, so it refuses rather than accepting forgeries", () => {
    assert.equal(auth.authOptions.secret, undefined);
  });

  test("session lookups report signed out instead of throwing", async () => {
    const request = new Request("https://example.com/api/me", {
      headers: { cookie: "next-auth.session-token=anything" },
    });
    assert.equal(await auth.getSessionUser(request), null);
  });
});
