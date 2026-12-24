import type { Metadata } from "next";
import Link from "next/link";
import Generator from "@/components/generator/generator";
import FreeProof from "@/components/marketing/free-proof";
import SoftwareAppJsonLd from "@/components/jsonld/software-app";
import { siteUrl } from "@/lib/site";
import { ArrowRight, Check } from "lucide-react";

/**
 * The objection page: "free qr code generator no expiration / no sign up /
 * no ads" is the highest-intent cluster in our keyword research (measured
 * via Google Autocomplete, Dec 2026 — volumes not quoted because they were
 * not measured). The page proves the claim mechanically (data inside the
 * image, decoded by the phone, drawn in the browser) instead of asserting
 * it, and states the honest limits of "never expires".
 */
const TITLE = "Free QR Code Generator — No Expiration, No Sign-Up";
const DESC =
  "Free QR codes that never expire, with no scan limit, watermark or account. Static codes are generated in your browser, so there is nothing to switch off.";
const PATH = "/free-qr-code-generator-no-expiration";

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

/** How dynamic codes die — the failure modes this page exists to contrast. */
const FAILURE_MODES = [
  {
    title: "The trial ends, and the redirect is switched off",
    body: "Dynamic codes point at the vendor's server, which costs money to run. When a free trial or subscription ends, that redirect is exactly what gets turned off — the printed code then lands people on a dead page. We documented this pattern across vendors in our comparison research (checked Dec 2026).",
  },
  {
    title: "A scan cap is reached in public",
    body: "Several free tiers count scans and stop — or start showing interstitials — once a quota is used up. A poster does not know it has been popular; it just stops working.",
  },
  {
    title: "The account lapses, or the company changes terms",
    body: "A code that depends on an account depends on that account existing forever, on unchanged terms, at a company that keeps the lights on. Static codes depend on none of that: there is no account in the loop.",
  },
];

const ROWS: { label: string; them: string; us: string }[] = [
  { label: "Expires", them: "Yes, when the plan or trial does", us: "Never — no server is involved" },
  { label: "Scan limit", them: "Common on free tiers", us: "Unlimited; the phone does the decoding" },
  { label: "Watermark", them: "Common on free tiers", us: "None on any export" },
  { label: "Account required", them: "Usually, to manage the redirect", us: "No" },
  { label: "Edit the destination later", them: "Yes — that is the paid feature", us: "No. Static means static (stated plainly, below)" },
  { label: "Works offline", them: "No — every scan phones home", us: "Yes" },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "Do free QR codes expire?",
    a: "Static ones do not. The data is encoded inside the image itself, so there is no timer, subscription or server that can lapse between your print run and the person scanning it. Dynamic codes — which store a short redirect link instead — can and do stop when the service behind them stops.",
  },
  {
    q: "Why did my other QR code stop working?",
    a: "Almost always because it was dynamic: the trial ended, a scan quota was hit, or the subscription lapsed and the vendor switched off the redirect. The image usually still scans perfectly — it is the destination behind it that died. Our guide Do QR codes expire? walks through the five ways it happens.",
  },
  {
    q: "What is the catch with a no-expiration code?",
    a: "You cannot edit it. The destination is fixed inside the image forever, so if you print a wrong URL, you reprint. If your destination changes often, that is the one job a dynamic code is for — and you should choose its vendor by asking what happens when you stop paying.",
  },
  {
    q: "Is there really no sign-up and no ads?",
    a: "There is no account to create and no email is asked for at download — the file is drawn in your browser, so there is nothing to gate behind a form. Downloads are never interrupted by ads or signup prompts. No watermark is added to any export either.",
  },
  {
    q: "Does 'never expires' have any limits at all?",
    a: "Two honest ones. The destination must still exist — a static code cannot resurrect a deleted page or a disconnected phone number. And physical damage is real, which is why error correction exists: at level H a code survives roughly 30% damage. Neither limit involves EasyQR, a server, or a subscription.",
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
      { "@type": "ListItem", position: 2, name: "No-expiration QR code generator", item: `${SITE_URL}${PATH}` },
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
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">No-expiration QR code generator</span>
          </nav>
          <h1 className="mt-3 max-w-3xl">Free QR code generator with no expiration</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            No expiration date, no scan limit, no watermark, no sign-up — and that is a property of how the code
            is made, not a plan tier. The destination lives inside the image, your phone does the decoding, and
            the code is drawn in your browser. There is nothing to lapse, because there is nothing to keep alive.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-zinc-200 pt-4 text-[13px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
            {["Never expires — no server involved", "Unlimited scans", "No account, no ads at download"].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand-700 dark:text-brand-400" /> {t}</li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-x pt-8">
        <Generator initialType="url" />
      </div>

      <div className="container-x">
        <section className="py-16 sm:py-20" aria-labelledby="why-die-heading">
          <p className="eyebrow">The failure mode</p>
          <h2 id="why-die-heading" className="mt-3">Why other people&apos;s free codes stop working</h2>
          <ol className="mt-8 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {FAILURE_MODES.map((s, i) => (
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

        <section className="border-t border-zinc-200 py-16 dark:border-zinc-800 sm:py-20" aria-labelledby="compare-heading">
          <p className="eyebrow">Side by side</p>
          <h2 id="compare-heading" className="mt-3">Static (here) vs a typical free dynamic tier</h2>
          <div className="mt-6 overflow-x-auto border-y border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr>
                  <th className="px-1 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">Question</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">Typical free dynamic tier</th>
                  <th className="w-[28%] px-2 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-brand-700 dark:text-brand-400">EasyQR static</th>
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

          <div className="mt-10 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
            <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">What &ldquo;no expiration&rdquo; does not mean</h3>
            <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              <li>Your destination still has to exist — a static code cannot resurrect a deleted page or a disconnected number.</li>
              <li>You cannot edit the destination after printing. That permanence is the trade for never expiring.</li>
              <li>Physical damage still counts — error correction H tolerates roughly 30% damage, not a coffee cup.</li>
            </ul>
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
            <Link href="/blog/do-qr-codes-expire" className="btn-secondary px-4 py-2 text-xs">Do QR codes expire? <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/compare" className="btn-secondary px-4 py-2 text-xs">How competitors handle expiry <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/qr-code-monkey-alternative" className="btn-secondary px-4 py-2 text-xs">QR Code Monkey alternative <ArrowRight className="h-3 w-3" /></Link>
            <Link href="/blog/static-vs-dynamic-qr-codes" className="btn-secondary px-4 py-2 text-xs">Static vs dynamic <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </section>
      </div>
    </>
  );
}
