"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

/** Dashboard-specific boundary: saved codes live in the database, so say so. */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Dashboard error", error.digest || error.message);
  }, [error]);

  return (
    <div className="container-x max-w-xl py-16">
      <AlertTriangle className="h-6 w-6 text-brand-600" aria-hidden />
      <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">Your codes could not be loaded</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        The dashboard reads from the server database, and that read failed. Nothing was deleted. Try
        again in a moment; if the page keeps failing, the database is unreachable on this host.
      </p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-zinc-500">Reference: {error.digest}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Go to the generator
        </Link>
        <Link href="/api/health" className="btn-ghost" target="_blank" rel="noreferrer">
          Check server health
        </Link>
      </div>
    </div>
  );
}
