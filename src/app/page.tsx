import type { Metadata } from "next";
import Link from "next/link";
import Generator from "@/components/generator/generator";
import { getSessionUser } from "@/lib/auth";
import AdSlot from "@/components/ad-slot";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "EasyQR — Free QR Code Generator with Custom Designs & Analytics",
  description:
    "Create a custom QR code in seconds. URLs, Wi-Fi, vCard, WhatsApp, SMS, events and more. Live preview, logo, colours, PNG/SVG/PDF downloads — free, no watermark, no signup.",
  alternates: { canonical: "/" },
};

/** Six claims, ordered by what a first-time visitor needs to know. */
const SPECS = [
  { n: "01", title: "Rendered in your browser", body: "Every code is drawn on your device. Nothing uploaded, no queue, no account." },
  { n: "02", title: "Designed, not just generated", body: "Dots, eyes, gradients, logos, frames — with a live contrast check that tells you when a colour will fail in print." },
  { n: "03", title: "Static codes never expire", body: "The data lives inside the image. No subscription sits between your poster and the person scanning it." },
  { n: "04", title: "Export at any size", body: "PNG to 4000px, true vector SVG, JPG, print-ready PDF, or straight to the clipboard." },
  { n: "05", title: "Tracking when you want it", body: "Optional dynamic codes count scans by country, device and day — and let you fix the link after printing." },
  { n: "06", title: "Quiet by default", body: "No watermark, no upsell on the download button, and IP addresses are stored only as a hash." },
];

const TYPES = [
  { href: "/url-qr-code-generator", title: "URL", body: "Links, menus, campaigns" },
  { href: "/wifi-qr-code-generator", title: "Wi-Fi", body: "Guests connect instantly" },
  { href: "/vcard-qr-code-generator", title: "vCard", body: "Digital business card" },
  { href: "/whatsapp-qr-code-generator", title: "WhatsApp", body: "Chat without saving a number" },
];

const GUIDES = [
  { href: "/blog/do-qr-codes-expire", t: "Do QR codes expire?", d: "Static ones don't. Dynamic ones die with the subscription." },
  { href: "/blog/what-a-qr-code-subscription-really-costs", t: "What a subscription costs", d: "$195 to $1,050 over three years for one code." },
  { href: "/blog/why-wont-my-qr-code-scan", t: "Why won't it scan?", d: "Six causes, five of them fixable without a reprint." },
];

const FAQS = [
  { q: "Are EasyQR codes really free?", a: "Yes. Every QR type, every download format (PNG, JPG, SVG, PDF) and unlimited scans are free for static codes. There is no watermark and no trial timer." },
  { q: "Do the QR codes expire?", a: "Static QR codes never expire — the destination is encoded inside the image itself. Dynamic QR codes only stop working if you disable them or set an expiry date." },
  { q: "Can I add a logo to my QR code?", a: "Yes. Upload a PNG, JPG or SVG logo, set its size, and we automatically raise error correction to H so the code still scans reliably." },
  { q: "What is the difference between static and dynamic QR codes?", a: "A static QR encodes its content directly and can never be changed. A dynamic QR encodes a short EasyQR link that redirects to your destination, so you can edit the URL later and see scan analytics." },
  { q: "Do I need an account?", a: "No account is needed to generate or download any static QR code. Signing in is optional and only needed to save codes, use folders, create dynamic codes or view analytics." },
  { q: "Do these QR codes work with iPhone and Android cameras?", a: "Yes. Codes are generated to the ISO/IEC 18004 standard and our automated tests decode the output with jsQR to verify every type scans correctly." },
];

export default async function HomePage() {
  const user = await getSessionUser();
  const isPro = user?.plan === "pro";
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* ---- Hero: left-aligned, one accent, the tool sits where the promise ends ---- */}
      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="container-x pb-14 pt-12 sm:pt-16">
          <div className="max-w-[46rem]">
            <p className="eyebrow">Free · no account · no watermark</p>
            <h1 className="mt-4">
              Make a QR code that still works
              <br className="hidden sm:block" /> when it is printed.
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              Type your details, watch the preview, download the file. Twelve formats, real design control, and a
              contrast check that stops you printing something unreadable.
            </p>
            <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
              {[
                ["12", "QR formats"],
                ["4000px", "Max PNG export"],
                ["0", "Watermarks"],
              ].map(([v, k]) => (
                <div key={k}>
                  <dt className="eyebrow">{k}</dt>
                  <dd className="tnum mt-1 font-display text-xl text-zinc-900 dark:text-white">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* The workbench */}
          <div className="mt-10">
            <div className="flex items-center justify-between border-x border-t border-zinc-200 bg-zinc-50 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="eyebrow">Live editor</span>
              <span className="text-[11px] text-zinc-500">Changes render as you type</span>
            </div>
            <div className="border border-zinc-200 p-4 dark:border-zinc-800 sm:p-6">
              <Generator signedIn={!!user} />
            </div>
          </div>
        </div>
      </section>

      <div className="container-x">
        <AdSlot slot="home-top" isPro={isPro} />

        {/* ---- Spec list: two columns, hairlines, no card boxes ---- */}
        <section className="grid gap-8 border-b border-zinc-200 py-16 dark:border-zinc-800 md:grid-cols-[minmax(0,18rem)_1fr] md:gap-16 md:py-24" aria-labelledby="why-heading">
          <div>
            <p className="eyebrow">What you get</p>
            <h2 id="why-heading" className="mt-3">
              The free plan is the whole generator.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
              Paid features exist only for things that cost us money to run: a redirect, a database row, a scan log.
              Drawing a QR code costs nothing, so we do not charge for it.
            </p>
          </div>
          <dl className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {SPECS.map((s) => (
              <div key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr]">
                <dt className="tnum font-mono text-xs text-zinc-400">{s.n}</dt>
                <dd>
                  <span className="block text-[15px] font-semibold text-zinc-900 dark:text-white">{s.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{s.body}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ---- Types: index-style list, not four identical cards ---- */}
        <section className="border-b border-zinc-200 py-16 dark:border-zinc-800 md:py-20" aria-labelledby="types-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Start somewhere</p>
              <h2 id="types-heading" className="mt-3">Pick the code you came for.</h2>
            </div>
            <Link href="/bulk-qr-code-generator" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-400">
              Need hundreds? Generate from a list <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-px border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800 sm:grid-cols-2 lg:grid-cols-4">
            {TYPES.map((t) => (
              <li key={t.href} className="bg-paper dark:bg-zinc-950">
                <Link href={t.href} className="group flex h-full min-h-24 flex-col justify-between p-4 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900">
                  <span className="flex items-center justify-between gap-2 text-[15px] font-semibold text-zinc-900 dark:text-white">
                    {t.title}
                    <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700 dark:group-hover:text-brand-400" />
                  </span>
                  <span className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">{t.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ---- How it works: numbered rows ---- */}
        <section className="border-b border-zinc-200 py-16 dark:border-zinc-800 md:py-20" aria-labelledby="how-heading">
          <p className="eyebrow">How it works</p>
          <h2 id="how-heading" className="mt-3 max-w-lg">Three steps, about twenty seconds.</h2>
          <ol className="mt-8 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {[
              { n: "01", t: "Choose a type", d: "URL, Wi-Fi, vCard, SMS, event — twelve formats, validated as you type." },
              { n: "02", t: "Make it yours", d: "Colours, shapes, logo and a frame. If it would scan badly, we say so before you download." },
              { n: "03", t: "Download and print", d: "PNG up to 4000px, vector SVG, JPG or a print-ready PDF — no watermark on any of them." },
            ].map((s) => (
              <li key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr]">
                <span className="tnum font-mono text-xs text-zinc-400">{s.n}</span>
                <div>
                  <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">{s.t}</h3>
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---- Guides: internal links from the highest-authority page into the blog ---- */}
        <section className="border-b border-zinc-200 py-16 dark:border-zinc-800 md:py-20" aria-labelledby="guides-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Before you print</p>
              <h2 id="guides-heading" className="mt-3">Three questions worth two minutes.</h2>
            </div>
            <Link href="/blog" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 underline-offset-4 hover:underline dark:text-brand-400">
              All guides <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-8 grid gap-px border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800 sm:grid-cols-3">
            {GUIDES.map((g) => (
              <li key={g.href} className="bg-paper dark:bg-zinc-950">
                <Link href={g.href} className="group flex h-full flex-col justify-between p-4 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-900">
                  <span className="flex items-start justify-between gap-2 text-[15px] font-semibold text-zinc-900 dark:text-white">
                    {g.t}
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 group-hover:text-brand-700 dark:group-hover:text-brand-400" />
                  </span>
                  <span className="mt-4 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{g.d}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ---- Dynamic upsell: one line, one action ---- */}
        <section className="my-14 rounded-lg bg-zinc-900 px-6 py-10 text-zinc-100 sm:px-10" aria-labelledby="dynamic-heading">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow text-zinc-400">Optional</p>
              <h2 id="dynamic-heading" className="mt-2 text-xl text-white sm:text-2xl">
                Need to change a link after printing?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-300">
                Dynamic codes let you edit the destination, set an expiry date and see how many scans you got. Three are
                included; nothing you have already printed is switched off if you stop paying.
              </p>
            </div>
            <Link href="/pricing" className="btn-primary shrink-0 bg-white text-zinc-900 hover:bg-zinc-200">
              See what&apos;s included <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* ---- FAQ ---- */}
        <section className="border-t border-zinc-200 py-16 dark:border-zinc-800" aria-labelledby="faq-heading">
          <p className="eyebrow">Questions</p>
          <h2 id="faq-heading" className="mt-3">Asked before printing.</h2>
          <div className="mt-8 max-w-3xl divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {FAQS.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                  {f.q}
                  <span aria-hidden className="text-lg font-normal text-zinc-400 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
