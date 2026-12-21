"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!localStorage.getItem("easyqr-cookie-consent")) setTimeout(() => setShow(true), 800); }, []);
  if (!show) return null;
  // The analytics component listens for this event, so accepting loads the
  // beacon immediately instead of waiting for the next page load.
  const decide = (v: boolean) => {
    localStorage.setItem("easyqr-cookie-consent", v ? "all" : "essential");
    window.dispatchEvent(new Event("easyqr-consent-changed"));
    setShow(false);
  };
  return (
    <div className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 p-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="container-x flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          We use one essential cookie to keep you signed in. If you accept, we also load Cloudflare Web Analytics —
          cookieless and aggregate, no personal data. Decline and nothing but the login cookie is used.{" "}
          <Link href="/privacy" className="font-semibold text-brand-600 underline">Privacy policy</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => decide(false)} className="btn-secondary px-4 py-1.5 text-xs">Essential only</button>
          <button onClick={() => decide(true)} className="btn-primary px-4 py-1.5 text-xs">Accept all</button>
        </div>
      </div>
    </div>
  );
}
