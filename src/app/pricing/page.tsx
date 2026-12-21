import type { Metadata } from "next";
import ReadingStrip from "@/components/blog/reading-strip";
import Link from "next/link";
import UpgradeButton from "./upgrade-button";
import { Check, Minus } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing — free QR codes, Pro for dynamic links & analytics",
  description: "All static QR codes and downloads are free forever. Pro adds unlimited dynamic QR codes, scan analytics, bulk batches of 1000, saved brand styles and priority support.",
  alternates: { canonical: "/pricing" },
  // Kept reachable for anybody holding the URL, but unlisted everywhere and
  // kept out of search results while the product is presented as free only.
  robots: { index: false, follow: false },
};

const ROWS = [
  { feature: "Static QR codes (all 12 types)", free: true, pro: true },
  { feature: "PNG, JPG, SVG, PDF downloads", free: true, pro: true },
  { feature: "Custom colors, shapes, logo, frames", free: true, pro: true },
  { feature: "No watermark, unlimited scans", free: true, pro: true },
  { feature: "Dynamic QR codes (editable link)", free: "3", pro: "Unlimited" },
  { feature: "Scan analytics (country, device, day)", free: false, pro: true },
  { feature: "Password & expiry protection", free: false, pro: true },
  { feature: "Bulk generation per batch", free: "20", pro: "1000" },
  { feature: "Saved brand style presets", free: false, pro: true },
  { feature: "Ad-free experience", free: false, pro: true },
  { feature: "Priority email support", free: false, pro: true },
];

export default function PricingPage() {
  return (
    <div className="container-x py-12">
      <div className="max-w-2xl">
        <p className="eyebrow">Pricing</p>
        <h1 className="mt-3">Free to print. Paid to redirect.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          The generator is free and always will be. Pro exists for people who need to{" "}
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">change a link after printing</strong> and see what happened next.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-xl">Free</h2>
          <p className="mt-1 text-sm text-zinc-500">Forever. No card, no signup.</p>
          <p className="tnum mt-5 font-display text-4xl">$0</p>
          <ul className="mt-6 space-y-2 border-t border-zinc-200 pt-5 text-sm dark:border-zinc-800">
            {["All QR types & formats", "Full customization", "3 dynamic codes", "Bulk batches of 20", "Unlimited scans"].map((f) => (
              <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" /> {f}</li>
            ))}
          </ul>
          <Link href="/" className="btn-secondary mt-6 w-full">Start generating</Link>
        </div>

        <div className="rounded-lg border border-zinc-900 bg-card p-6 dark:border-zinc-100">
          <p className="eyebrow text-brand-700 dark:text-brand-400">Recommended</p>
          <h2 className="mt-2 text-xl">Pro</h2>
          <p className="mt-1 text-sm text-zinc-500">For marketers, venues and agencies.</p>
          <p className="tnum mt-5 font-display text-4xl">$6<span className="ml-1 font-sans text-sm font-normal text-zinc-500">/month</span></p>
          <p className="mt-1 text-xs text-zinc-500">or $60/year — two months free</p>
          <ul className="mt-6 space-y-2 border-t border-zinc-200 pt-5 text-sm dark:border-zinc-800">
            {["Everything in Free", "Unlimited dynamic codes", "Full scan analytics", "Bulk batches of 1000", "Password & expiry protection", "Saved brand styles, ad-free"].map((f) => (
              <li key={f} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-400" /> {f}</li>
            ))}
          </ul>
          <div className="mt-6"><UpgradeButton /></div>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-3xl">
        <p className="eyebrow">Side by side</p>
        <h2 className="mt-3">Compare plans</h2>
        <div className="mt-6 border-y border-zinc-200 dark:border-zinc-800">
          <table className="tnum w-full text-sm">
            <thead>
              <tr>
                <th className="px-1 py-3 text-left text-[13px] font-medium uppercase tracking-wide text-zinc-500">Feature</th>
                <th className="w-24 px-2 py-3 text-[13px] font-medium uppercase tracking-wide text-zinc-500">Free</th>
                <th className="w-24 px-2 py-3 text-[13px] font-medium uppercase tracking-wide text-brand-700 dark:text-brand-400">Pro</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.feature} className="border-t border-zinc-200 dark:border-zinc-800">
                  <td className="px-1 py-3 text-zinc-700 dark:text-zinc-300">{r.feature}</td>
                  <td className="px-2 py-3 text-center">{renderCell(r.free)}</td>
                  <td className="px-2 py-3 text-center">{renderCell(r.pro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-zinc-500">Prices in USD. Cancel anytime in the customer portal. Cancelling never switches off a code you have already printed — dynamic codes keep redirecting until you pause or delete them, and you can still edit them on Free.</p>
      </div>

      <div className="mx-auto mt-14 max-w-2xl space-y-4">
        <p className="eyebrow">Billing</p>
        <h2 className="mt-3">Questions about billing</h2>
        {[
          { q: "What happens to my dynamic codes if I downgrade?", a: "They keep redirecting. We never disable a code someone has already printed — you pause or delete it yourself from the dashboard. What you lose is the ability to add more codes beyond the free limit of 3." },
          { q: "Do free static codes ever expire?", a: "No. Static codes contain the data itself, so they work even if EasyQR disappeared tomorrow." },
          { q: "Can I get a refund?", a: "Email us within 14 days of your first payment and we’ll refund it, no questions asked." },
          { q: "Do you offer team or education pricing?", a: "Yes — non-profits, schools and registered charities get Pro free. Write to hello@easyqr.app from your organisation address." },
        ].map((f) => (
          <details key={f.q} className="card p-4">
            <summary className="cursor-pointer list-none text-sm font-bold">{f.q}</summary>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{f.a}</p>
          </details>
        ))}
      </div>

      <div className="mx-auto mt-14 max-w-2xl">
        <ReadingStrip
          slugs={["what-a-qr-code-subscription-really-costs", "do-qr-codes-expire"]}
          heading="How these prices compare"
          note="We did the arithmetic on nine competitors: the same single code costs $195 to $1,050 over three years."
        />
      </div>
    </div>
  );
}

function renderCell(v: boolean | string) {
  if (v === true) return <Check className="mx-auto h-4 w-4 text-brand-700 dark:text-brand-400" aria-label="Included" />;
  if (v === false) return <Minus className="mx-auto h-4 w-4 text-zinc-300" aria-label="Not included" />;
  return <span className="text-xs">{v}</span>;
}
