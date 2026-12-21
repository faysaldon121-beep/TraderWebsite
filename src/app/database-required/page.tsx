import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Check, Database, Minus } from "lucide-react";
import { DatabaseRequiredPath } from "./path-note";

export const metadata: Metadata = {
  title: "Database not configured · EasyQR",
  description: "This EasyQR deployment runs without a database, so accounts, saved codes, dynamic links and analytics are switched off.",
  robots: { index: false, follow: false },
};

const WORKS = [
  "The generator and all twelve QR types, with live preview",
  "PNG, JPG, SVG, PDF, clipboard and print export — no watermark",
  "Bulk codes by list or CSV, zipped in your browser",
  "The camera scanner, blog, pricing and every marketing page",
];

const NEEDS_DATABASE = [
  "Accounts, sign-in and saved codes",
  "Dynamic /r/{code} links with editable destinations",
  "Scan analytics and the dashboard",
  "The email newsletter",
];

export default function DatabaseRequiredPage() {
  return (
    <div className="container-x max-w-2xl py-12">
      <span className="inline-flex items-center gap-2 rounded-full border border-rule px-3 py-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
        <Database className="h-3.5 w-3.5 text-brand-600" aria-hidden />
        Deployment status
      </span>

      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        This deployment runs without a database
      </h1>

      <Suspense fallback={null}>
        <DatabaseRequiredPath />
      </Suspense>

      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        EasyQR is built so the QR work itself happens in your browser. That part is live right now and
        nothing about it is limited. The features that need a server to remember things between visits
        are switched off, because this host — a Cloudflare Worker — has no filesystem and cannot run
        SQLite.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Check className="h-4 w-4 text-brand-600" aria-hidden />
            Works here
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {WORKS.map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Minus className="h-4 w-4 text-zinc-400" aria-hidden />
            Needs a database
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            {NEEDS_DATABASE.map((item) => (
              <li key={item} className="flex gap-2">
                <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="card mt-3 p-5">
        <h2 className="text-sm font-bold">If you run this site</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Set <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">EASYQR_DB</code>{" "}
          to anything other than <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">off</code>{" "}
          and point{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">DATABASE_URL</code>{" "}
          at a writable SQLite file on a Node host — everything above turns on with no code changes.
          On Cloudflare the full feature set needs a D1 adapter. Both routes, with the exact
          configuration, are written up in the{" "}
          <a
            href="https://github.com/faysaldon121-beep/TraderWebsite/blob/main/docs/deploy-cloudflare.md"
            className="font-semibold text-brand-600 underline-offset-2 hover:underline"
          >
            deployment notes
          </a>
          . Run <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-800">/api/health</code>{" "}
          to see exactly which subsystems this host provides.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          Generate a QR code
        </Link>
        <Link href="/bulk-qr-code-generator" className="btn-secondary">
          Make a batch
        </Link>
      </div>

      <p className="mt-6 text-xs text-zinc-500">
        Codes you create here are never uploaded — the artwork is drawn in your browser and stays on
        this device.
      </p>
    </div>
  );
}
