import { normalizeSiteUrl } from "@/lib/site-url";

/**
 * Canonical site origin, without a trailing slash, always absolute.
 *
 * A hand-typed `NEXT_PUBLIC_SITE_URL` without a scheme used to crash
 * `next build` at `metadataBase: new URL(...)`; `normalizeSiteUrl` accepts it.
 */
export const siteUrl = () => normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/**
 * Origin for links built inside a request handler.
 *
 * When no site URL is configured the request's own origin is the most accurate
 * answer, so that beats the localhost default.
 */
export const siteOrigin = (requestUrl: string) =>
  process.env.NEXT_PUBLIC_SITE_URL
    ? siteUrl()
    : (() => {
        try {
          return new URL(requestUrl).origin;
        } catch {
          return normalizeSiteUrl(undefined);
        }
      })();
