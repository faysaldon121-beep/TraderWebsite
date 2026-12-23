import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, MessagesSquare, ShieldAlert } from "lucide-react";
import { AUTHOR } from "@/lib/author";

/**
 * Contact.
 *
 * This page used to publish two @easyqr.app addresses and claim "a real person
 * reads every message, usually within one business day". Neither inbox is
 * monitored, so the addresses were removed rather than softened: the support
 * route is the public issue tracker, which actually works and can be followed
 * up.
 */
export const metadata: Metadata = {
  title: "Contact EasyQR",
  description:
    "How to report a bug, request a feature or flag something unsafe on EasyQR. There is no support inbox on this deployment — the public issue tracker is the working channel.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-x max-w-2xl py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        There is no support inbox on this deployment, so nothing here asks you to email an address that nobody reads.
        Bugs, corrections and feature requests go to the public issue tracker, where they stay visible and can be
        followed up properly. It is run by {AUTHOR.name}, who builds the site.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <a
          href={AUTHOR.issues}
          rel="noopener"
          target="_blank"
          className="card group p-5 transition hover:border-brand-300"
        >
          <MessagesSquare className="h-5 w-5 text-brand-600" />
          <h2 className="mt-2 text-sm font-bold">Bugs, corrections, features</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            A code that will not scan, a wrong price on a comparison page, or something missing from the generator.
          </p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
            Open an issue <ExternalLink className="h-3 w-3" aria-hidden />
          </p>
        </a>
        <div className="card p-5">
          <ShieldAlert className="h-5 w-5 text-amber-600" />
          <h2 className="mt-2 text-sm font-bold">Something unsafe</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Dynamic short links are disabled on this deployment — there is no database behind them — so no EasyQR
            address can currently redirect anywhere. If something else looks wrong, open an issue describing it without
            posting personal details.
          </p>
        </div>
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
