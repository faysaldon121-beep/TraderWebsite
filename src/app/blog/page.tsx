import type { Metadata } from "next";
import Link from "next/link";
import { POSTS } from "@/lib/posts";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Blog — practical QR code guides",
  description: "Short, useful guides on designing, printing and tracking QR codes. No jargon, no growth-hacking filler.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  return (
    <div className="container-x max-w-3xl py-12">
      <p className="eyebrow">Guides</p>
      <h1 className="mt-3">Notes on making QR codes people actually scan.</h1>
      <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        Short, specific answers to the questions that decide whether a printed code still works next year.
      </p>
      <ul className="mt-10 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="group block py-6 transition-colors hover:bg-zinc-100/60 dark:hover:bg-zinc-900/40">
              <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500">
                <time dateTime={p.date}>{new Date(p.date).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}</time>
                <span>·</span><span>{p.readingMinutes} min read</span>
              </div>
              <h2 className="mt-1 flex items-center justify-between gap-3 text-lg font-bold">
                {p.title}
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="rounded-sm border border-zinc-200 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">{t}</span>
                ))}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="text-lg">Skip the reading and just make one</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Everything here is about getting a code that still works when it is printed, laminated and forgotten about.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Link href="/" className="btn-secondary px-3 py-1.5">Generator <ArrowRight className="h-3 w-3" /></Link>
          <Link href="/wifi-qr-code-generator" className="btn-secondary px-3 py-1.5">Wi-Fi codes</Link>
          <Link href="/vcard-qr-code-generator" className="btn-secondary px-3 py-1.5">vCard codes</Link>
          <Link href="/scan" className="btn-secondary px-3 py-1.5">Scanner</Link>
          <Link href="/pricing" className="btn-secondary px-3 py-1.5">Pricing</Link>
          <Link href="/newsletter" className="btn-secondary px-3 py-1.5">Get the letter</Link>
        </div>
      </div>
      <p className="mt-8 text-xs text-zinc-500">This blog is built with MDX — new posts are plain markdown files under <code>src/app/blog</code>.</p>
    </div>
  );
}
