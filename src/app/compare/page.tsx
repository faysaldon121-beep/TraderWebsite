import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { COMPETITORS, CHECKED } from "@/lib/competitors";

export const metadata: Metadata = {
  title: "QR code platform comparisons — what each one charges, and what happens to your code",
  description:
    "Dated comparisons of Bitly, QR Code Generator, QR TIGER, Uniqode and QR Code Monkey: free tiers, entry prices, and what happens to a printed code when you stop paying.",
  alternates: { canonical: "/compare" },
};

export default function CompareIndex() {
  return (
    <div className="container-x max-w-3xl py-10 sm:py-14">
      <p className="eyebrow">Compare</p>
      <h1 className="mt-3">What each platform charges, and what happens to your code</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        Every QR vendor sells the same thing: a code whose destination can be edited after printing. The differences are
        in the free tier and in what happens the day you stop paying. Each page below quotes the vendor&apos;s own numbers
        with the date they were checked, says plainly where that product is the better choice, and lists what we do not
        offer yet.
      </p>
      <p className="mt-3 text-xs text-zinc-500">Figures checked {CHECKED}. Prices change — verify before buying.</p>

      <ul className="mt-8 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {COMPETITORS.map((c) => (
          <li key={c.slug}>
            <Link href={`/compare/${c.slug}`} className="group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
              <span>
                <span className="block text-[15px] font-semibold text-zinc-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">
                  {c.name} vs EasyQR
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{c.verdict}</span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="text-lg">Or skip the reading</h2>
        <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          A static code costs nothing, needs no account, and cannot be switched off. Make one and print it.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/" className="btn-primary px-4 py-2 text-sm">Open the generator <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/bulk-qr-code-generator" className="btn-secondary px-4 py-2 text-sm">Generate from a list</Link>
        </div>
      </div>
    </div>
  );
}
