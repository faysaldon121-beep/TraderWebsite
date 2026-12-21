import type { Metadata } from "next";
import { Mail, ShieldAlert, MessagesSquare } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact EasyQR",
  description: "Get help with a QR code, report an abusive dynamic link, or ask about team and education pricing.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-x max-w-2xl py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Contact us</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        A real person reads every message. We usually reply within one business day.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a href="mailto:hello@easyqr.app" className="card group p-5 transition hover:border-brand-300">
          <Mail className="h-5 w-5 text-brand-600" />
          <h2 className="mt-2 text-sm font-bold">General support</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Questions about codes, plans or printing.</p>
          <p className="mt-2 text-xs font-semibold text-brand-600">hello@easyqr.app</p>
        </a>
        <a href="mailto:abuse@easyqr.app" className="card group p-5 transition hover:border-red-300">
          <ShieldAlert className="h-5 w-5 text-red-600" />
          <h2 className="mt-2 text-sm font-bold">Report abuse</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Phishing, malware or impersonation on a dynamic link.</p>
          <p className="mt-2 text-xs font-semibold text-red-600">abuse@easyqr.app</p>
        </a>
      </div>

      <div className="card mt-3 p-5">
        <MessagesSquare className="h-5 w-5 text-brand-600" />
        <h2 className="mt-2 text-sm font-bold">Include these details</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
          <li>For a support question: the short link (e.g. /r/abc123) or a screenshot of the code.</li>
          <li>For an abuse report: the short link, where you saw it, and what happened when you scanned.</li>
          <li>For billing: the email address on your account — never send card numbers.</li>
        </ul>
      </div>

      <p className="mt-6 text-xs text-zinc-500">
        Non-profits, schools and registered charities get Pro free — write from your organisation address and we’ll set it up.
      </p>
    </div>
  );
}
