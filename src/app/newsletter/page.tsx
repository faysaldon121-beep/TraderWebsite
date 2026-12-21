import type { Metadata } from "next";
import Link from "next/link";
import NewsletterSignup from "@/components/newsletter-signup";

export const metadata: Metadata = {
  title: "The EasyQR letter — occasional notes on QR codes that survive printing",
  description:
    "One short letter when there is something worth printing: new QR types, print tests, and teardowns of QR features that do not survive contact with reality. Unsubscribe in one click.",
  alternates: { canonical: "/newsletter" },
  openGraph: {
    title: "The EasyQR letter",
    description: "Occasional notes on QR codes that survive contact with paper.",
    url: "/newsletter",
  },
};

export default function NewsletterPage() {
  return (
    <div className="container-x max-w-3xl py-12">
      <p className="eyebrow">Newsletter</p>
      <h1 className="mt-3">One letter, when there is something worth printing.</h1>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        No drip sequence. No &ldquo;just checking in&rdquo;. When we have measured something useful about QR codes,
        print, or the vendors who sell them, it arrives in one email and then goes quiet again.
      </p>

      <div className="mt-8 border-y border-zinc-200 py-5 dark:border-zinc-800">
        <NewsletterSignup source="page" />
        <p className="mt-2 text-xs text-zinc-500">
          Single opt-in: you are subscribed immediately, and every email has a one-click unsubscribe. We store your address
          and nothing else — see the{" "}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-brand-700 dark:hover:text-brand-400">
            privacy policy
          </Link>
          .
        </p>
      </div>

      <h2 className="mt-12 text-xl">What tends to appear in it</h2>
      <ul className="mt-5 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {[
          ["Print tests", "Contrast and size measurements from codes that were actually printed, laminated and scanned in daylight."],
          ["Vendor teardowns", "What happens to your codes when a subscription lapses — checked against the vendor's own terms, dated."],
          ["New capability", "A new QR type, export format or fix, described in a sentence rather than a launch campaign."],
        ].map(([title, body]) => (
          <li key={title} className="py-4">
            <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{body}</p>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        Prefer to read at your own pace? The same material lives in the{" "}
        <Link href="/blog" className="font-medium text-brand-700 underline underline-offset-4 dark:text-brand-400">
          guides
        </Link>
        .
      </p>
    </div>
  );
}
