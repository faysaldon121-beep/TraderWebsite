import { BadgeCheck, Download, ScanLine, WifiOff } from "lucide-react";

/**
 * The proof block: the four claims that separate us from every subscription QR
 * platform, stated as facts we can actually stand behind.
 *
 * Used on the home page, the four type pages and the comparison pages, so a
 * visitor arriving on any of them meets the same promise. No price, no plan, no
 * upgrade — the paid tier is unlisted (see README §11).
 */
const CLAIMS = [
  {
    icon: BadgeCheck,
    title: "No account, ever",
    body: "Nothing is metered, so there is nothing to sign up for. The download button does not ask for an email.",
  },
  {
    icon: Download,
    title: "No watermark",
    body: "The file you export is the file you print. PNG to 4000px, true vector SVG, JPG and print-ready PDF.",
  },
  {
    icon: WifiOff,
    title: "No scan limit",
    body: "A static code is decoded by the phone, not by our server. It keeps working offline, and it cannot be switched off.",
  },
  {
    icon: ScanLine,
    title: "No expiry date",
    body: "The destination lives inside the image, so the poster, menu or business card works as long as it exists.",
  },
];

export default function FreeProof({ heading = "Everything here is free" }: { heading?: string }) {
  return (
    <section className="border-t border-zinc-200 py-12 dark:border-zinc-800" aria-labelledby="free-proof-heading">
      <p className="eyebrow">What you get</p>
      <h2 id="free-proof-heading" className="mt-3">
        {heading}
      </h2>
      <dl className="mt-8 grid gap-px border border-zinc-200 bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-800 sm:grid-cols-2">
        {CLAIMS.map((c) => (
          <div key={c.title} className="bg-paper p-5 dark:bg-zinc-950">
            <dt className="flex items-center gap-2 text-[15px] font-semibold text-zinc-900 dark:text-white">
              <c.icon className="h-4 w-4 text-brand-700 dark:text-brand-400" aria-hidden />
              {c.title}
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{c.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
