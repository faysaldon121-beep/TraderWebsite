import Link from "next/link";
import Generator from "@/components/generator/generator";
import { getPost } from "@/lib/posts";
import { siteUrl } from "@/lib/site";
import type { QrType } from "@/lib/qr-data";
import AdSlot from "@/components/ad-slot";
import FreeProof from "@/components/marketing/free-proof";
import SoftwareAppJsonLd from "@/components/jsonld/software-app";
import { ArrowRight, Check } from "lucide-react";

export interface TypePageConfig {
  type: QrType;
  /** Canonical path of this page. Defaults to the type's generator slug. */
  path?: string;
  h1: string;
  intro: string;
  steps: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
  tips: string[];
  related: { href: string; label: string }[];
  /** Slugs of blog posts worth reading next — rendered as an internal-link block. */
  reading?: string[];
}

export default function QrTypePage({ config }: { config: TypePageConfig }) {
  const reading = (config.reading ?? []).map((slug) => getPost(slug)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: config.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const SITE_URL = siteUrl();
  const path = config.path ?? `/${config.type}-qr-code-generator`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: config.h1, item: `${SITE_URL}${path}` },
    ],
  };
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: config.h1,
    step: config.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.body })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SoftwareAppJsonLd />

      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="container-x py-10 sm:py-14">
          <nav className="text-xs text-zinc-500" aria-label="Breadcrumb">
            <Link href="/" className="underline-offset-4 hover:text-brand-700 hover:underline dark:hover:text-brand-400">Home</Link><span className="mx-1.5">/</span>
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">{config.h1}</span>
          </nav>
          <h1 className="mt-3 max-w-3xl">{config.h1}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">{config.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-zinc-200 pt-4 text-[13px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            {config.tips.map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" /> {t}</li>)}
          </ul>
        </div>
      </section>

      <div className="container-x pt-8">
        <Generator initialType={config.type} />
      </div>

      <div className="container-x">
        <AdSlot slot="type-page" />

        <section className="py-16 sm:py-20" aria-labelledby="how">
          <p className="eyebrow">Step by step</p>
          <h2 id="how" className="mt-3">How to make a {config.h1.toLowerCase()}</h2>
          <ol className="mt-8 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {config.steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr]">
                <span className="tnum font-mono text-xs text-zinc-400">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">{s.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-zinc-200 py-16 dark:border-zinc-800" aria-labelledby="faq">
          <p className="eyebrow">Questions</p>
          <h2 id="faq" className="mt-3">Frequently asked questions</h2>
          <div className="mt-8 max-w-3xl divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {config.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                  {f.q}
                  <span aria-hidden className="text-lg font-normal text-zinc-400 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <FreeProof />

        <section className="border-t border-zinc-200 py-14 dark:border-zinc-800">
          <h2 className="text-xl">Other QR code generators</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {config.related.map((r) => (
              <Link key={r.href} href={r.href} className="btn-secondary px-4 py-2 text-xs">{r.label} <ArrowRight className="h-3 w-3" /></Link>
            ))}
          </div>
        </section>

        {reading.length > 0 && (
          <section className="border-t border-zinc-200 py-14 dark:border-zinc-800">
            <h2 className="text-xl">Related reading</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {reading.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-4 text-sm transition hover:border-brand-300 dark:border-zinc-800 dark:hover:border-brand-800"
                  >
                    <span>
                      <span className="font-semibold text-zinc-900 group-hover:text-brand-700 dark:text-zinc-100 dark:group-hover:text-brand-400">{post.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-zinc-500">{post.description}</span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
