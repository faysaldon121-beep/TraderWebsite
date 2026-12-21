/**
 * The one secret the application itself needs.
 *
 * It signs the session JWT and the password-gate cookie on dynamic links — so it
 * is only *used* when accounts or password-protected codes are in play. A
 * deployment that runs the public site without a database (Cloudflare Workers,
 * `EASYQR_DB=off`) never signs anything and does not need it.
 *
 * Development and tests fall back to a fixed string so a fresh clone runs with no
 * configuration. Production does not: a shared, public default would let anyone
 * mint a session token, so a missing secret fails closed. Sign-in then errors
 * loudly instead of pretending, and `/api/health` names the reason.
 */
export const authSecret: string | undefined =
  process.env.NEXTAUTH_SECRET ||
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV === "production" ? undefined : "dev-insecure-secret");

/** True when the secret came from the environment rather than the dev fallback. */
export const authSecretConfigured = Boolean(process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET);
