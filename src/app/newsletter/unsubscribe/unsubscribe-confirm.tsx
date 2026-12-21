"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";

/** Unsubscribing is a POST from a visible button, never a side effect of opening the link. */
export default function UnsubscribeConfirm({ token }: { token?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  if (!token) {
    return (
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">
        This link is missing its token. Open the unsubscribe link from the bottom of any email we sent you.
      </p>
    );
  }

  async function submit() {
    setState("busy");
    try {
      const res = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setState("error");
        setMessage(data.error ?? "Could not unsubscribe — try the link again.");
        return;
      }
      setState("done");
      setMessage(data.message ?? "You have been removed from the list.");
    } catch {
      setState("error");
      setMessage("Network problem — try again.");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden />
        {message} Changed your mind?{" "}
        <Link href="/newsletter" className="underline underline-offset-4">
          Subscribe again
        </Link>
        .
      </p>
    );
  }

  return (
    <div>
      <button type="button" className="btn-primary" onClick={submit} disabled={state === "busy"}>
        {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Unsubscribe me
      </button>
      {state === "error" && (
        <p role="alert" className="error-text">
          {message}
        </p>
      )}
    </div>
  );
}
