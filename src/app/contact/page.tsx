import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Mail, MessagesSquare, ShieldAlert } from "lucide-react";
import { AUTHOR } from "@/lib/author";

/**
 * Contact.
 *
 * Two routes, and only these two: one monitored inbox (AUTHOR.email) and the
 * public issue tracker. The @easyqr.app addresses that used to live here were
 * never monitored, so they are gone for good. No response time is promised —
 * the owner never gave one.
 */
export const metadata: Metadata = {
  title: "Contact EasyQR",
  description:
    "Email EasyQR about a QR code, a data request or something unsafe, or file a bug in the public issue tracker. One address, reaching the person who builds the site.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-x max-w-2xl py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Email reaches {AUTHOR.name} directly — the same person who builds and maintains the site. Bug reports also
        belong in the public issue tracker, where they stay searchable and can be fixed in the open.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a href={AUTHOR.mailto("EasyQR: question")} className="card group p-5 transition hover:border-brand-300">
          <Mail className="h-5 w-5 text-brand-600" />
          <h2 className="mt-2 text-sm font-bold">Questions & support</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            A code that will not scan, printing trouble, or a question about how something works.
          </p>
          <p className="mt-2 break-all text-xs font-semibold text-brand-600">{AUTHOR.email}</p>
        </a>
        <a
          href={AUTHOR.issues}
          rel="noopener"
          target="_blank"
          className="card group p-5 transition hover:border-brand-300"
        >
          <MessagesSquare className="h-5 w-5 text-brand-600" />
          <h2 className="mt-2 text-sm font-bold">Bugs, corrections, features</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Something broken or missing, or a wrong price on a comparison page. Public and searchable.
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
            Open an issue <ExternalLink className="h-3 w-3" aria-hidden />
          </p>
        </a>
        <a href={AUTHOR.mailto("EasyQR: abuse report")} className="card group p-5 transition hover:border-red-300 sm:col-span-2">
          <ShieldAlert className="h-5 w-5 text-red-600" />
          <h2 className="mt-2 text-sm font-bold">Something unsafe</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Impersonation, a phishing page using our name, or a code published with our branding. Email it rather than
            posting it publicly.
          </p>
          <p className="mt-2 break-all text-xs font-semibold text-red-600">{AUTHOR.email}</p>
        </a>
      </div>

      <div className="card mt-3 p-5">
        <h2 className="text-sm font-bold">What makes a report fixable</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
          <li>The QR type and the exact content you used (a screenshot of the form is ideal).</li>
          <li>What happened instead: the scan failed, the download was wrong, the preview was blank.</li>
          <li>Your browser and whether the code was scanned on iPhone or Android.</li>
        </ul>
        <p className="mt-3 text-xs text-zinc-500">
          Never include passwords, card numbers or anything private in a public issue.
        </p>
      </div>

      <p className="mt-8 text-xs text-zinc-500">
        Prefer background first?{" "}
        <Link href="/about" className="inline-flex items-center gap-1 font-semibold text-brand-700 underline dark:text-brand-400">
          Read about the site <ArrowRight className="h-3 w-3" />
        </Link>
      </p>
    </div>
  );
}
