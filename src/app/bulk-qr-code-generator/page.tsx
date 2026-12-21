import type { Metadata } from "next";
import Link from "next/link";
import ReadingStrip from "@/components/blog/reading-strip";
import { getSessionUser } from "@/lib/auth";
import { bulkLimit, CSV_HINT, CSV_TEMPLATE } from "@/lib/bulk";
import BulkTool from "./bulk-tool";

export const metadata: Metadata = {
  title: "Bulk QR Code Generator — hundreds of codes from one list",
  description:
    "Make one QR code per row of your spreadsheet and download them all as a ZIP. 20 free, 1,000 with Pro. Generated in your browser — nothing is uploaded.",
  alternates: { canonical: "/bulk-qr-code-generator" },
  openGraph: {
    title: "Bulk QR Code Generator — hundreds of codes from one list",
    description: "One row per code, one ZIP at the end. 20 free, 1,000 with Pro. Nothing leaves your browser.",
    url: "/bulk-qr-code-generator",
  },
};

export default async function BulkGeneratorPage() {
  const user = await getSessionUser();
  const plan = user?.plan === "pro" ? "pro" : "free";
  return (
    <div className="container-x max-w-4xl py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Bulk QR code generator</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        Have a list of links — a hundred tables, a branch directory, a stack of product pages? Paste or drop it here and
        download every QR code as a ZIP of print-ready SVGs. The codes are drawn in your browser, so your list is never
        uploaded and there is no queue to wait in.
      </p>

      <div className="mt-6">
        <BulkTool plan={plan} limit={bulkLimit(plan)} signedIn={!!user} />
      </div>

      <section className="mt-10 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">What your file should look like</h2>
        <p>
          A spreadsheet or CSV with two columns. <strong className="font-semibold text-zinc-900 dark:text-zinc-100">label</strong> is the
          name you will recognise the code by (it becomes the filename), <strong className="font-semibold text-zinc-900 dark:text-zinc-100">link</strong> is
          whatever the code should contain — a web address, a Wi-Fi login, a phone number, plain text.
        </p>
        <pre className="overflow-auto rounded-xl bg-zinc-950 p-4 text-xs text-zinc-200">{CSV_TEMPLATE}</pre>
        <p className="text-xs">
          {CSV_HINT} Already have a file with <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px] dark:bg-zinc-800">name</code> and{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px] dark:bg-zinc-800">data</code> columns, or{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-[11px] dark:bg-zinc-800">url</code>? Those still work — no reformatting needed.
          Commas and quotes inside a cell are fine. Anything over 2,000 characters, or a row with no link, is skipped and reported by row number.
        </p>
        <p className="text-xs">
          Need a single code with a logo, gradient or frame?{" "}
          <Link href="/" className="font-semibold text-brand-700 hover:underline dark:text-brand-400">Use the main generator</Link> — it does
          the design work. This page is for volume: one colour pair, one download.
        </p>
      </section>

      <ReadingStrip
        slugs={["why-wont-my-qr-code-scan", "what-a-qr-code-subscription-really-costs"]}
        heading="Printing a batch? Read this first"
        note="Dense content and low-contrast brand colours fail at scale, where nobody notices until the run is on the table."
      />
    </div>
  );
}
