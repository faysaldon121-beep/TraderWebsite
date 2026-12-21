"use client";
import { useEffect, useState } from "react";

export interface SessionState {
  signedIn: boolean;
  plan: "free" | "pro";
  /** false until /api/me has answered (or definitively failed) */
  loaded: boolean;
}

/**
 * Client-side session probe.
 *
 * Public pages are statically rendered so they never import the database — on an
 * edge runtime that import is what turns `/` into a 500. They ask /api/me instead
 * and stay usable when there is no database at all (the request simply fails and
 * the visitor is treated as signed out).
 */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ signedIn: false, plan: "free", loaded: false });

  useEffect(() => {
    let live = true;
    fetch("/api/me", { headers: { accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { signedIn?: boolean; plan?: string } | null) => {
        if (!live) return;
        setState({ signedIn: !!data?.signedIn, plan: data?.plan === "pro" ? "pro" : "free", loaded: true });
      })
      .catch(() => {
        if (live) setState((s) => ({ ...s, loaded: true }));
      });
    return () => {
      live = false;
    };
  }, []);

  return state;
}
