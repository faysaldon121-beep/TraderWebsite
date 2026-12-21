"use client";
import { useId, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

/**
 * Single opt-in signup.
 *
 * The server returns the same message whether the address was new, returning or
 * already subscribed, so this component never guesses either.
 */
export default function NewsletterSignup({
  source = "page",
  layout = "inline",
}: {
  source?: "footer" | "page";
  layout?: "inline" | "stacked";
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setState("error");
        setMessage(data.error ?? "Something went wrong — try again.");
        return;
      }
      setState("done");
      setMessage(data.message ?? "You are on the list.");
      setEmail("");
    } catch {
      setState("error");
      setMessage("Network problem — try again.");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden />
        <span>{message}</span>
      </p>
    );
  }

  return (
    <form onSubmit={submit} className={layout === "inline" ? "flex flex-col gap-2 sm:flex-row" : "flex flex-col gap-2"}>
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      <input
        id={id}
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-invalid={state === "error" ? true : undefined}
        aria-describedby={`${id}-msg`}
        className="input sm:max-w-xs"
        disabled={state === "busy"}
      />
      <button type="submit" className="btn-primary shrink-0" disabled={state === "busy" || !email}>
        {state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
        Subscribe
      </button>
      <p id={`${id}-msg`} aria-live="polite" className={`text-xs ${state === "error" ? "error-text" : "sr-only"}`}>
        {message}
      </p>
    </form>
  );
}
