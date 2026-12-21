import type { Metadata } from "next";
import Link from "next/link";
import ReadingStrip from "@/components/blog/reading-strip";
import { ArrowRight } from "lucide-react";
import Scanner from "./scanner";

export const metadata: Metadata = {
  title: "QR Code Scanner — scan with your camera or an image",
  description: "Scan any QR code with your phone camera or upload an image. We decode the content locally in your browser and warn you about suspicious links before you open them.",
  alternates: { canonical: "/scan" },
};

export default function ScanPage() {
  return (
    <div className="container-x max-w-3xl py-10">
      <h1 className="text-3xl font-semibold tracking-tight">QR code scanner</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Point your camera at a code or drop in a screenshot. Decoding happens entirely on your device — the image is never uploaded.
      </p>
      <div className="mt-6"><Scanner /></div>

      {/*
       * Someone scanning a code is QR-aware and one step from needing one of
       * their own — that is the cheapest audience on the site, so the next step
       * is a real CTA block rather than a link buried in a paragraph.
       */}
      <div className="mt-8 grid gap-3 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="text-[15px] font-semibold text-zinc-900 dark:text-white">Need a code of your own?</p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Same browser, same free tool: pick a type, style it, download the file. No account, no watermark, and no scan limit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="btn-primary px-4 py-2 text-sm">Make a QR code <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/bulk-qr-code-generator" className="btn-secondary px-4 py-2 text-sm">From a list</Link>
        </div>
      </div>
      <section className="mt-10 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Before you open a scanned link</h2>
        <p>
          QR codes can hide anything a URL can. EasyQR flags shortened links, raw IP addresses, non-HTTPS destinations and
          punycode domains — the most common tricks used in QR phishing (“quishing”). When in doubt, open the link on a device
          where you are not signed in, and never enter passwords or card details straight from a scan.
        </p>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">No camera permission?</h2>
        <p>Upload a screenshot instead. Most phones let you long-press a QR image in the camera roll and scan it natively too. If a code you printed no longer scans, the cause is almost always contrast, size or print damage — <Link href="/blog/why-wont-my-qr-code-scan" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">the checklist covers all six causes</Link>.</p>
      </section>

      <ReadingStrip
        slugs={["why-wont-my-qr-code-scan", "do-qr-codes-expire"]}
        heading="If a code will not scan at all"
        note="Nine times out of ten it is contrast, size or a damaged print — not the phone."
      />
    </div>
  );
}
