"use client";
import { useEffect, useState } from "react";

export interface SessionState {
  signedIn: boolean;
  plan: "free" | "pro";
  /** false until /api/me has answered (or definitively failed) */
  loaded: boolean;
}

const SIGNED_OUT: SessionState = { signedIn: false, plan: "free", loaded: true };

/**
 * Ask the server who is signed in.
 *
 * Deliberately not a hook: the public pages are static and must not make a
 * request just to render. Call this from an event handler — the moment an
 * action actually needs an account — and it costs one request, once.
 */
export async function fetchSession(): Promise<SessionState> {
  try {
    const response = await fetch("/api/me", { headers: { accept: "application/json" } });
    if (!response.ok) return SIGNED_OUT;
    const data = (await response.json()) as { signedIn?: boolean; plan?: string } | null;
    return { signedIn: !!data?.signedIn, plan: data?.plan === "pro" ? "pro" : "free", loaded: true };
  } catch {
    return SIGNED_OUT;
  }
}

/**
 * Client-side session probe.
 *
 * Public pages are statically rendered so they never import the database — on an
 * edge runtime that import is what turns `/` into a 500. When a page genuinely
 * needs the plan up front (pricing, the bulk tool), pass `enabled: true` (the
 * default) and it asks immediately; elsewhere pass `enabled: false` and nothing
 * is requested at all. Pages that only need the answer after a click should not
 * use this hook — call `fetchSession()` in the handler instead.
 */
export function useSession({ enabled = true }: { enabled?: boolean } = {}): SessionState {
  const [state, setState] = useState<SessionState>({ signedIn: false, plan: "free", loaded: !enabled });

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    fetchSession().then((next) => {
      if (live) setState(next);
    });
    return () => {
      live = false;
    };
  }, [enabled]);

  return enabled ? state : SIGNED_OUT;
}
