import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import FreeProof from "@/components/marketing/free-proof";
import type { Competitor } from "@/lib/competitors";
import { WE_DO_NOT_DO } from "@/lib/competitors";

/**
 * Shared layout for a comparison page.
 *
 * The order is deliberate: the verdict first (so nobody has to scroll for the
 * answer), then their terms in their own numbers, then who they suit, then what
 * we do not do. A comparison that only lists the other side's weaknesses is an
 * advert, and readers treat it like one.
 */
export default function ComparePage({ vendor }: { vendor: Competitor }) {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: vendor.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const rows: { label: string; them: string; us: string }[] = [
    { label: "Price for a printed code", them: "Free tier only covers trials or capped codes — see below", us: "$0, with nothing to cancel" },
    { label: "Account required", them: "Usually, before any dynamic code exists", us: "No account at any point" },
    { label: "Watermark on exports", them: "Logo interstitial on free-plan scans at some vendors", us: "None — the file is the file" },
    { label: "Scan limit", them: "Capped on free tiers, unlimited once paid", us: "None: the phone decodes the image" },
    { label: "What happens when you stop paying", them: "Codes deactivate, or redirects are cut off after a grace period", us: "Nothing — there is no billing relationship" },
    { label: "Edit the destination after printing", them: "Yes, on paid plans", us: "No — we do not offer it yet" },
    { label: "Scan analytics", them: "Yes, on paid plans", us: "No — we do not offer it yet" },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="container-x py-10 sm:py-14">
          <nav className="text-xs text-zinc-500" aria-label="Breadcrumb">
            <Link href="/" className="underline-offset-4 hover:text-brand-700 hover:underline dark:hover:text-brand-400">Home</Link>
            <span className="mx-1.5">/</span>
            <Link href="/compare" className="underline-offset-4 hover:text-brand-700 hover:underline dark:hover:text-brand-400">Compare</Link>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{vendor.name}</span>
          </nav>
          <h1 className="mt-3 max-w-3xl">{vendor.name} vs EasyQR</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">{vendor.verdict}</p>
          <p className="mt-3 text-xs text-zinc-500">{vendor.what}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/" className="btn-primary px-4 py-2 text-sm">Make a free code <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/compare" className="btn-secondary px-4 py-2 text-sm">All comparisons</Link>
          </div>
        </div>
      </section>

      <div className="container-x">
        <section className="py-12" aria-labelledby="terms">
          <p className="eyebrow">Their terms</p>
          <h2 id="terms" className="mt-3">What {vendor.name} actually charges</h2>
          <dl className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {[
              { t: "Free tier", d: vendor.freeTier },
              { t: "Cheapest paid plan", d: vendor.entryPrice },
              { t: "If you stop paying", d: vendor.afterCancellation },
            ].map((row) => (
              <div key={row.t} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-[13px] font-semibold uppercase tracking-wide text-zinc-500">{row.t}</dt>
                <dd className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{row.d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Figures checked {vendor.checked}. Prices are the vendor&apos;s own, quoted from their pricing page and
            cross-checked against independent comparisons published in the same period. Plan terms change often — verify on
            the vendor&apos;s site before you buy.
          </p>
        </section>

        <section className="border-t border-zinc-200 py-12 dark:border-zinc-800" aria-labelledby="side-by-side">
          <p className="eyebrow">Side by side</p>
          <h2 id="side-by-side" className="mt-3">The same two questions, both products</h2>
          <div className="mt-6 overflow-x-auto border-y border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr>
                  <th className="px-1 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">Question</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">{vendor.name}</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-brand-700 dark:text-brand-400">EasyQR</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-zinc-200 dark:border-zinc-800">
                    <td className="px-1 py-3 font-medium text-zinc-800 dark:text-zinc-200">{r.label}</td>
                    <td className="px-2 py-3 text-zinc-600 dark:text-zinc-400">{r.them}</td>
                    <td className="px-2 py-3 text-zinc-600 dark:text-zinc-400">{r.us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid gap-6 border-t border-zinc-200 py-12 dark:border-zinc-800 md:grid-cols-2">
          <section aria-labelledby="their-win">
            <p className="eyebrow">Where they win</p>
            <h2 id="their-win" className="mt-3 text-xl">Choose {vendor.name} if…</h2>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {vendor.bestFor.map((b) => (
                <li key={b} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" aria-hidden /> {b}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="watch-out">
            <p className="eyebrow">Read twice</p>
            <h2 id="watch-out" className="mt-3 text-xl">Before you print at volume</h2>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {vendor.watchOut.map((w) => (
                <li key={w} className="flex gap-2"><Minus className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden /> {w}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="border-t border-zinc-200 py-12 dark:border-zinc-800" aria-labelledby="we-do-not">
          <p className="eyebrow">The honest part</p>
          <h2 id="we-do-not" className="mt-3">What we do not do</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            A comparison page that only lists the other side&apos;s problems is an advertisement. These are the features {vendor.name} has
            and we do not, today:
          </p>
          <ul className="mt-4 max-w-2xl space-y-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {WE_DO_NOT_DO.map((d) => (
              <li key={d} className="flex gap-2"><Minus className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden /> {d}</li>
            ))}
          </ul>
        </section>

        <section className="border-t border-zinc-200 py-12 dark:border-zinc-800" aria-labelledby="migration">
          <p className="eyebrow">If you are switching</p>
          <h2 id="migration" className="mt-3">A printed code cannot be moved between vendors</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            If a code on a menu or a poster already points at {vendor.name}&apos;s servers, no other company can redirect it —
            the destination is baked into their infrastructure. Switching means printing a new code, whatever the vendor
            comparison tables imply. The time to avoid that is <em>before</em> the print run: a static code contains its
            destination, so it works for as long as the thing it points at exists, without a subscription in the middle.
          </p>
        </section>

        <FreeProof heading="No subscription, no switch-off" />

        <section className="border-t border-zinc-200 py-12 dark:border-zinc-800" aria-labelledby="faq">
          <p className="eyebrow">Questions</p>
          <h2 id="faq" className="mt-3">{vendor.name}, answered plainly</h2>
          <div className="mt-6 max-w-3xl divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {vendor.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                  {f.q}
                  <span aria-hidden className="text-lg font-normal text-zinc-400 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-500">
            Sources for every figure above:{" "}
            {vendor.sources.map((s, i) => (
              <span key={s.url}>
                <a href={s.url} rel="nofollow noopener" target="_blank" className="underline underline-offset-2 hover:text-brand-700 dark:hover:text-brand-400">{s.label}</a>
                {i < vendor.sources.length - 1 ? " · " : "."}
              </span>
            ))}
          </p>
        </section>
      </div>
    </>
  );
}
