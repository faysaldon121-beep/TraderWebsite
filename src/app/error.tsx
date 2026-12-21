"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Last-resort boundary for any page that throws while rendering on the server.
 *
 * The common real-world cause on a small deployment is a database that is
 * unreachable mid-request; /api/health reports which subsystem failed, so the
 * message points there rather than claiming to know.
 */
export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Server-side detail is not exposed to the browser; the digest is the join key for logs.
    console.error("Page error", error.digest || error.message);
  }, [error]);

  return (
    <div className="container-x max-w-xl py-16">
      <AlertTriangle className="h-6 w-6 text-brand-600" aria-hidden />
      <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight">Something went wrong on our end</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        This page could not be rendered. It is not your browser and nothing you did was lost — QR artwork
        never leaves your device. If it keeps happening, the deployment may be missing a database or a
        secret; <code className="font-mono text-xs">/api/health</code> lists exactly what the server has.
      </p>
      {error.digest ? <p className="mt-2 font-mono text-xs text-zinc-500">Reference: {error.digest}</p> : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Back to the generator
        </Link>
      </div>
    </div>
  );
}
