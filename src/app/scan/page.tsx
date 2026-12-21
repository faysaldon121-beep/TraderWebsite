import type { Metadata } from "next";
import Link from "next/link";
import ReadingStrip from "@/components/blog/reading-strip";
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
      <section className="mt-10 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Before you open a scanned link</h2>
        <p>
          QR codes can hide anything a URL can. EasyQR flags shortened links, raw IP addresses, non-HTTPS destinations and
          punycode domains — the most common tricks used in QR phishing (“quishing”). When in doubt, open the link on a device
          where you are not signed in, and never enter passwords or card details straight from a scan.
        </p>
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">No camera permission?</h2>
        <p>Upload a screenshot instead. Most phones let you long-press a QR image in the camera roll and scan it natively too. Scanning someone else&apos;s code and want to make your own? <Link href="/" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">Open the generator</Link>, or <Link href="/bulk-qr-code-generator" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">make many at once</Link>.</p>
      </section>

      <ReadingStrip
        slugs={["why-wont-my-qr-code-scan", "do-qr-codes-expire"]}
        heading="If a code will not scan at all"
        note="Nine times out of ten it is contrast, size or a damaged print — not the phone."
      />
    </div>
  );
}
