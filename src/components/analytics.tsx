"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

/**
 * Cloudflare Web Analytics — cookieless, aggregate, and only after consent.
 *
 * Two gates, both deliberate:
 *
 * 1. `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` must be set. Unset means no script is
 *    requested at all, so a local checkout or a preview deploy sends nothing
 *    anywhere.
 * 2. The visitor must have accepted analytics in the cookie banner. The
 *    preference lives in `localStorage` and the banner dispatches a
 *    consent-change event, so accepting loads the beacon without a reload.
 *
 * Cloudflare's beacon sets no cookies and collects no personal data, but the
 * privacy page promises choice, so choice is what actually gates it.
 */

const CONSENT_KEY = "easyqr-cookie-consent";
const CONSENT_EVENT = "easyqr-consent-changed";

/** Read the stored preference. Exported so the banner writes one shape only. */
export function readAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "all";
  } catch {
    return false;
  }
}

/** Whether analytics can run in this build at all. */
export const analyticsConfigured = () => Boolean(process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN);

export default function Analytics() {
  const token = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!token) return;
    const sync = () => setAccepted(readAnalyticsConsent());
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener("storage", sync); // consent given in another tab
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [token]);

  if (!token || !accepted) return null;

  return (
    <Script
      defer
      strategy="afterInteractive"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
