import type { Metadata } from "next";
import Link from "next/link";
import Generator from "@/components/generator/generator";
import FreeProof from "@/components/marketing/free-proof";
import SoftwareAppJsonLd from "@/components/jsonld/software-app";
import { siteUrl } from "@/lib/site";
import { ArrowRight, Check } from "lucide-react";

/**
 * Targets the "qr code monkey" alternative cluster (49.5K + 22.2K + 11K
 * searches/mo at KD 1–9 in our measured keyword data — see
 * docs/seo/keywords.csv). Honest framing is the point: Monkey is a good
 * free static generator, so the differences are specific and checkable,
 * not disparagement. Facts about Monkey from its homepage, checked
 * 19 Dec 2026; see docs/qrcode-monkey-onpage-analysis.md.
 */
const TITLE = "QR Code Monkey Alternative — same free codes, no upsell";
const DESC =
  "A QR Code Monkey alternative with the same free static promise: logo, colours, PNG/SVG/PDF, no account — plus free bulk codes and no upsell at download.";
const PATH = "/qr-code-monkey-alternative";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: PATH },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: PATH,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }],
  },
};

const ROWS: { label: string; them: string; us: string }[] = [
  { label: "Static codes", them: "Free and unlimited", us: "Free and unlimited" },
  { label: "Account or watermark", them: "None", us: "None" },
  { label: "Expiry or scan limits", them: "None — codes are static", us: "None — codes are static" },
  { label: "After you download", them: "An upsell prompt for the paid QR Code Generator (by Bitly)", us: "Nothing. The file is yours." },
  { label: "Where your code is made", them: "On their servers; images are cached there for about 24 hours", us: "In your browser. Nothing is uploaded." },
  { label: "Logo in the centre", them: "Yes, plus a stock logo gallery", us: "Yes — bring your own logo (PNG, JPG, SVG)" },
  { label: "Colours, gradients, shapes", them: "Custom colours and eye colour, body/eye shapes", us: "All of that, plus a separate eye-ball colour" },
  { label: "Templates", them: "Template gallery", us: "8 built-in presets" },
  { label: "Download formats", them: "PNG, SVG, PDF, EPS (PDF/EPS are classic codes without design or logo)", us: "PNG to 4000px, SVG, JPG, designed PDF, copy-to-clipboard, print" },
  { label: "Bulk codes", them: "A feature of the paid sibling product", us: "Free here, as a ZIP, made in your browser" },
  { label: "QR scanner page", them: "Not on the free site", us: "Free scanner — flags suspicious links" },
  { label: "Editable codes / scan stats", them: "Via the paid sibling's trial; dynamic codes stop when a trial ends", us: "Not offered on this live site (no database) — see the honest limits below" },
  { label: "QR types", them: "14 tabs, incl. MeCard and separate Bitcoin/Facebook tabs", us: "12 types; one Social type covers 6 platforms, Payment covers crypto" },
];

const STEPS = [
  {
    title: "Make your code here",
    body: "Same ritual as Monkey: pick a type, enter the content, add a logo if you want one. The editor is at the top of this page and identical in spirit.",
  },
  {
    title: "Download in your format",
    body: "PNG up to 4000px for screens and small print, SVG for anything large, designed PDF for print runs. No prompt stands between you and the file.",
  },
  {
    title: "Test-scan before the print run",
    body: "Open your phone camera and scan the result. Static codes from either generator behave identically once printed — the difference is everything around the download.",
  },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is QR Code Monkey really free?",
    a: "For static codes, yes: unlimited, no account, no watermark, no expiry, commercial use allowed. We checked its homepage in December 2026. Where it differs is around the free tier: downloads prompt you to sign up for its paid sibling (QR Code Generator by Bitly), where dynamic codes and statistics live behind a trial.",
  },
  {
    q: "Why look for an alternative, then?",
    a: "Two reasons. First, the download moment: Monkey shows signup prompts between you and your file. Second, scope: bulk generation and a scanner page are paid-sibling territory there, and free here — and EasyQR draws your code in your browser instead of caching the image on a server.",
  },
  {
    q: "Can I edit a Monkey (or EasyQR) code after printing?",
    a: "No. Both are static: the content lives inside the image. Changing the destination means generating and printing a new code. Dynamic, editable codes exist at Monkey's paid sibling — and at EasyQR's dormant tier — but neither is something to rely on from a free page, so we say so plainly.",
  },
  {
    q: "Will codes from either site stop working later?",
    a: "No. Static codes are decoded by the phone that scans them; no server sits in the middle to lapse, expire or count scans. They work until the destination itself disappears — a deleted page, a changed phone number.",
  },
  {
    q: "Which one should I choose?",
    a: "If you want EPS files, a MeCard tab, separate Bitcoin/Facebook tabs or a stock logo gallery, Monkey does those. If you want the same free static code with no signup prompt at download, free bulk ZIPs, a scanner, and JPG/designed-PDF exports, EasyQR is the better fit. Both are honest free tiers for static codes.",
  },
];

export default function Page() {
  const SITE_URL = siteUrl();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "QR Code Monkey alternative", item: `${SITE_URL}${PATH}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <SoftwareAppJsonLd />

      <section className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="container-x py-10 sm:py-14">
          <nav className="text-xs text-zinc-500" aria-label="Breadcrumb">
            <Link href="/" className="underline-offset-4 hover:text-brand-700 hover:underline dark:hover:text-brand-400">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">QR Code Monkey alternative</span>
          </nav>
          <h1 className="mt-3 max-w-3xl">QR Code Monkey alternative</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            Monkey is a genuinely good free generator — unlimited static codes, no account, no expiry. This page is
            for the two things it does around that free tier: a signup prompt between you and your download, and
            bulk/scanner features kept for its paid sibling. Same free codes here, without the funnel.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-zinc-200 pt-4 text-[13px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            {["Free static codes, unlimited scans", "No upsell at download", "Generated in your browser — nothing uploaded"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" /> {t}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-x pt-8">
        <Generator initialType="url" />
      </div>

      <div className="container-x">
        <section className="py-16 sm:py-20" aria-labelledby="compare-heading">
          <p className="eyebrow">Side by side</p>
          <h2 id="compare-heading" className="mt-3">What differs, and what does not</h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            The core promise is identical — free static codes that never expire — because both sites generate the
            same kind of code. The differences are in everything wrapped around the download.
          </p>
          <div className="mt-6 overflow-x-auto border-y border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr>
                  <th className="px-1 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">Question</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">QR Code Monkey</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-brand-700 dark:text-brand-400">EasyQR</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label} className="border-t border-zinc-200 dark:border-zinc-800">
                    <td className="px-1 py-3 font-medium text-zinc-800 dark:text-zinc-200">{r.label}</td>
                    <td className="px-2 py-3 text-zinc-600 dark:text-zinc-400">{r.them}</td>
                    <td className="px-2 py-3 text-zinc-600 dark:text-zinc-400">{r.us}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Monkey facts checked on qrcode-monkey.com, 19 Dec 2026. The longer version, with dates and sources,
            is on our{" "}
            <Link href="/compare/qr-code-monkey" className="font-semibold text-brand-700 underline underline-offset-2 dark:text-brand-400">
              QR Code Monkey comparison
            </Link>
            .
          </p>
        </section>

        <section className="border-t border-zinc-200 py-16 dark:border-zinc-800 sm:py-20" aria-labelledby="switch-heading">
          <p className="eyebrow">Switching</p>
          <h2 id="switch-heading" className="mt-3">Sixty seconds, same workflow</h2>
          <ol className="mt-8 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-4 py-5 sm:grid-cols-[3rem_1fr]">
                <span className="tnum font-mono text-xs text-zinc-400">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">{s.title}</h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
              <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Choose Monkey if you need</h3>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                <li>EPS downloads (classic codes, no design or logo)</li>
                <li>A MeCard tab, or separate Bitcoin/Facebook/Twitter tabs</li>
                <li>A stock logo gallery instead of uploading your own</li>
                <li>Dynamic codes and scan statistics later, via its paid sibling</li>
              </ul>
            </div>
            <div className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
              <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">Choose EasyQR if you want</h3>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                <li>No signup prompt between you and the file</li>
                <li>Bulk codes free, generated locally as a ZIP</li>
                <li>Nothing uploaded — your code is drawn in your browser</li>
                <li>JPG, designed PDF, clipboard copy and a free scanner page</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200 py-16 dark:border-zinc-800" aria-labelledby="faq">
          <p className="eyebrow">Questions</p>
          <h2 id="faq" className="mt-3">Frequently asked questions</h2>
          <div className="mt-8 max-w-3xl divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {FAQS.map((f) => (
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
          <h2 className="text-xl">Keep reading</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/compare/qr-code-monkey" className="btn-secondary px-4 py-2 text-xs">Full Monkey comparison <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/free-qr-code-generator-no-expiration" className="btn-secondary px-4 py-2 text-xs">No-expiration generator <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/compare" className="btn-secondary px-4 py-2 text-xs">All comparisons <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/blog/do-qr-codes-expire" className="btn-secondary px-4 py-2 text-xs">Do QR codes expire? <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
