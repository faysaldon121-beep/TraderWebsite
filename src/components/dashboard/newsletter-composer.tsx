"use client";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useToast } from "@/components/ui/toast";

const TEMPLATE = `## What changed

Two sentences on the thing you made or measured.

- A specific, checkable claim
- Another one

[Read the full note](/blog/do-qr-codes-expire)`;

/**
 * Two-step send: composing is reversible, sending is not, so the second click
 * says exactly what will happen.
 */
export default function NewsletterComposer({ recipientCount }: { recipientCount: number }) {
  const router = useRouter();
  const { toast } = useToast();
  const ids = { subject: useId(), body: useId() };
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const canSend = subject.trim().length >= 3 && body.trim().length >= 20 && recipientCount > 0;

  async function send() {
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body }),
      });
      const data = (await res.json()) as { sent?: number; error?: string };
      if (!res.ok) {
        toast(data.error ?? "Could not send", "error");
        return;
      }
      toast(`Wrote ${data.sent} email${data.sent === 1 ? "" : "s"} to the outbox`);
      setSubject("");
      setBody("");
      setConfirming(false);
      router.refresh();
    } catch {
      toast("Network problem — nothing was sent", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={ids.subject} className="label">
          Subject
        </label>
        <input
          id={ids.subject}
          className="input"
          value={subject}
          maxLength={140}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="What we learned printing 400 codes"
        />
        <p className="hint">{subject.length}/140</p>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor={ids.body} className="label">
            Body — Markdown
          </label>
          <button
            type="button"
            className="text-xs text-brand-700 underline underline-offset-4 hover:no-underline dark:text-brand-400"
            onClick={() => setBody(TEMPLATE)}
          >
            Insert template
          </button>
        </div>
        <textarea
          id={ids.body}
          className="input min-h-56 font-mono text-[13px] leading-relaxed"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={"## Heading\n\nA paragraph.\n\n- A bullet"}
        />
        <p className="hint">
          Supports headings, bold, italics, links, lists and rules. The unsubscribe link is added automatically per recipient.
        </p>
      </div>

      {!confirming ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <p className="text-xs text-zinc-500">
            {recipientCount === 0 ? "No confirmed subscribers yet." : `Goes to ${recipientCount} confirmed subscriber${recipientCount === 1 ? "" : "s"}.`}
          </p>
          <button className="btn-primary" onClick={() => setConfirming(true)} disabled={!canSend || busy}>
            <Send className="h-4 w-4" aria-hidden /> Continue
          </button>
        </div>
      ) : (
        <div className="rounded-md border border-zinc-300 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900">
          <p className="text-sm font-medium text-zinc-900 dark:text-white">Send to {recipientCount} subscriber{recipientCount === 1 ? "" : "s"}?</p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            This writes {recipientCount} <code>.eml</code> file{recipientCount === 1 ? "" : "s"} to the outbox and records the send. There is no
            mail provider configured, so nothing leaves this machine — open a file to check how it looks.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-primary" onClick={send} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
              {busy ? "Writing…" : "Send now"}
            </button>
            <button className="btn-secondary" onClick={() => setConfirming(false)} disabled={busy}>
              Back to editing
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
