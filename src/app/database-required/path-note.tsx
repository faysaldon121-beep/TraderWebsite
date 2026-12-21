"use client";

import { useSearchParams } from "next/navigation";

/**
 * Names the page the visitor actually asked for (the middleware preserves it as
 * `?from=`). Client-side so the page itself stays statically prerendered.
 */
export function DatabaseRequiredPath() {
  const from = useSearchParams().get("from");
  if (!from || !from.startsWith("/")) return null;
  return (
    <p className="mt-3 text-sm text-zinc-500">
      You asked for <code className="font-mono text-xs text-ink dark:text-zinc-300">{from}</code>, which needs
      storage this host does not have.
    </p>
  );
}
