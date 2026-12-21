"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!localStorage.getItem("easyqr-cookie-consent")) setTimeout(() => setShow(true), 800); }, []);
  if (!show) return null;
  const decide = (v: boolean) => { localStorage.setItem("easyqr-cookie-consent", v ? "all" : "essential"); setShow(false); };
  return (
    <div className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-200 bg-white/95 p-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="container-x flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          We use one essential cookie to keep you signed in. Nothing else is collected today — if aggregate, cookieless
          analytics are switched on, they will only measure visitors who accepted here. We never sell data.{" "}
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
