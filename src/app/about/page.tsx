import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Mail, Minus } from "lucide-react";
import { AUTHOR } from "@/lib/author";
import { siteUrl } from "@/lib/site";
import { COMPETITORS } from "@/lib/competitors";

/**
 * The About page.
 *
 * Editorial rule: every sentence here is either something the owner told us
 * (pen name, role) or something the repository proves (what the generator does,
 * what the tests cover, what is not built yet). No founding myth, no team photo,
 * no numbers we cannot point at.
 */
export const metadata: Metadata = {
  title: "About EasyQR — who runs it, why it is free, and what it does not do",
  description:
    "EasyQR is a free QR code generator built and maintained by faysaldon. How it works, why there is no subscription, what the tests cover, and what the site deliberately does not offer yet.",
  alternates: { canonical: "/about" },
};

const SITE = siteUrl();

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    mainEntity: {
      "@type": "Person",
      name: AUTHOR.name,
      jobTitle: AUTHOR.role,
      url: `${SITE}/about`,
      knowsAbout: ["QR codes", "web applications", "printing"],
    },
    publisher: { "@type": "Organization", name: "EasyQR", url: SITE },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="container-x max-w-3xl py-10 sm:py-14">
        <p className="eyebrow">About</p>
        <h1 className="mt-3">A free QR generator, and the reason it stays free</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          EasyQR makes QR codes in your browser. There is no free plan to be upgraded from — the generator, every
          format, every export and unlimited codes are the product.
        </p>

        {/* ---- Who ---- */}
        <section className="mt-10 flex flex-col gap-5 border-y border-zinc-200 py-8 dark:border-zinc-800 sm:flex-row sm:items-start">
          <span
            aria-hidden
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-zinc-300 bg-paper font-display text-2xl font-semibold text-brand-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-brand-400"
          >
            {AUTHOR.initials}
          </span>
          <div>
            <h2 className="text-xl">{AUTHOR.name}</h2>
            <p className="mt-0.5 text-sm font-medium text-zinc-500">{AUTHOR.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              EasyQR is built and maintained by {AUTHOR.name}: one person&apos;s project rather than a product team&apos;s
              roadmap. That is also why the site can promise that nothing will ever start charging you for a code you
              have already printed.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              The source is public:{" "}
              <a href={AUTHOR.repo} rel="noopener" target="_blank" className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-400">
                the repository on GitHub <ExternalLink className="inline h-3 w-3" aria-hidden />
              </a>
              .
            </p>
          </div>
        </section>

        {/* ---- Why free ---- */}
        <section className="py-10" aria-labelledby="why-free">
          <p className="eyebrow">Why it is free</p>
          <h2 id="why-free" className="mt-3">Because a static code costs us nothing to keep alive</h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            A QR code is not a link to our servers. The destination is encoded inside the pattern, and the phone that
            scans it does the decoding — no request reaches us, so there is no per-scan cost to pass on. The generator
            itself runs in the browser, which means the drawing happens on your device rather than ours.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Subscription QR businesses are not being dishonest when they charge: an editable redirect needs a server
            running every day, a database row and a scan log, and that genuinely costs money. We simply do not offer
            that feature yet, so there is nothing to bill for.
          </p>
          <ul className="mt-5 grid gap-2 text-sm text-zinc-600 dark:text-zinc-400 sm:grid-cols-2">
            {["No account, so nothing is metered", "No watermark on any export", "No scan limit to count", "No expiry date to enforce"].map((t) => (
              <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden /> {t}</li>
            ))}
          </ul>
        </section>

        {/* ---- How it is built ---- */}
        <section className="border-t border-zinc-200 py-10 dark:border-zinc-800" aria-labelledby="how-built">
          <p className="eyebrow">How it is built</p>
          <h2 id="how-built" className="mt-3">Boring choices, tested output</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            <li>
              <strong className="text-zinc-900 dark:text-zinc-100">Next.js on Cloudflare Workers.</strong> The public
              pages are statically rendered; the QR itself is drawn client-side, so nothing is uploaded.
            </li>
            <li>
              <strong className="text-zinc-900 dark:text-zinc-100">Every code type is decode-tested.</strong> Each of the
              twelve formats is generated in the test suite and decoded with jsQR — the same decoder many scanner apps
              use. If it cannot be read there, it does not ship.
            </li>
            <li>
              <strong className="text-zinc-900 dark:text-zinc-100">Contrast is checked before export.</strong> The
              generator measures the foreground against the background and warns when a colour will fail in print,
              instead of letting you discover it on a poster.
            </li>
            <li>
              <strong className="text-zinc-900 dark:text-zinc-100">Comparisons carry dates.</strong> The{" "}
              <Link href="/compare" className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-400">platform comparisons</Link>{" "}
              quote other vendors&apos; own prices with the day they were checked ({COMPETITORS.length} vendors), because
              an undated price is a guess.
            </li>
          </ul>
        </section>

        {/* ---- What it does not do ---- */}
        <section className="border-t border-zinc-200 py-10 dark:border-zinc-800" aria-labelledby="not-yet">
          <p className="eyebrow">The honest part</p>
          <h2 id="not-yet" className="mt-3">What EasyQR does not do</h2>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {[
              "Editable destinations after printing — a short link needs a database, and this deployment does not have one.",
              "Scan analytics: country, device, time of day. Without redirects there is nothing to count.",
              "Accounts with saved libraries on the live site, for the same reason.",
              "Scanning isn't part of this page — but the free scanner at /scan decodes an image locally and flags suspicious links.",
            ].map((t) => (
              <li key={t} className="flex gap-2"><Minus className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden /> {t}</li>
            ))}
          </ul>
        </section>

        {/* ---- Contact ---- */}
        <section className="border-t border-zinc-200 py-10 dark:border-zinc-800" aria-labelledby="contact">
          <p className="eyebrow">Contact</p>
          <h2 id="contact" className="mt-3">Where to send things</h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Email goes straight to {AUTHOR.name}&apos;s inbox — the same address handles questions, data requests and
            abuse reports. Bug reports and corrections belong in the public issue tracker, where they stay searchable
            and get fixed in the open.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a href={AUTHOR.mailto("EasyQR: question")} className="btn-primary px-4 py-2 text-sm">
              <Mail className="h-4 w-4" aria-hidden /> Email {AUTHOR.email.replace(/@.*/, "")}
            </a>
            <a href={AUTHOR.issues} rel="noopener" target="_blank" className="btn-secondary px-4 py-2 text-sm">
              Issue tracker <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
            <Link href="/contact" className="text-sm font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-400">
              Contact page <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
