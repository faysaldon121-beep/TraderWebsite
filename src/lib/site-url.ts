/**
 * Canonical site URL handling.
 *
 * `NEXT_PUBLIC_SITE_URL` is typed into a hosting dashboard by hand, so it
 * arrives in every shape people actually use: with a trailing slash, without a
 * scheme (`easyqr.example.com`), with a path, wrapped in quotes, or not at all.
 * Anything that hands the raw string to `new URL()` — `metadataBase` during
 * `next build`, short links, unsubscribe links, the sitemap — then throws
 * `TypeError: Invalid URL` and takes the whole build down with it.
 *
 * Normalising in exactly one place turns that failure into a working URL.
 */

/** Used when the variable is missing or unusable. */
const FALLBACK = "http://localhost:3000";

/** `scheme://` at the start of the value. */
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/**
 * Return a usable absolute origin for a configured site URL: scheme present,
 * no trailing slash, no path or query (a base URL with a path produces broken
 * canonical and short links).
 *
 * Never throws — a value that cannot be repaired falls back to localhost so a
 * bad dashboard setting degrades the SEO tags instead of failing the deploy.
 * `/api/health` reports what was configured and what it became.
 */
export function normalizeSiteUrl(raw: string | undefined | null): string {
  const value = (raw ?? "").trim().replace(/^["']|["']$/g, "");
  if (!value) return FALLBACK;

  // Bare host ("example.com"), protocol-relative ("//example.com") and
  // host:port all end up https — every deployment target serves TLS.
  const withScheme = HAS_SCHEME.test(value) ? value : `https://${value.replace(/^\/+/, "")}`;

  try {
    const url = new URL(withScheme);
    if (!url.hostname) return FALLBACK;
    return url.origin;
  } catch {
    return FALLBACK;
  }
}

/** True when the configured value already had a scheme (used for diagnostics). */
export function siteUrlHasScheme(raw: string | undefined | null): boolean {
  return HAS_SCHEME.test((raw ?? "").trim());
}
