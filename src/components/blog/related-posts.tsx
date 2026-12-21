import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { relatedPosts } from "@/lib/posts";

/** Contextual tool links per post — keeps the article → generator path short. */
const TOOLS: Record<string, { href: string; label: string }[]> = {
  "why-wont-my-qr-code-scan": [
    { href: "/", label: "Test contrast in the generator" },
    { href: "/scan", label: "Scan an existing code" },
  ],
  "what-a-qr-code-subscription-really-costs": [
    { href: "/bulk-qr-code-generator", label: "Bulk-generate a list" },
    { href: "/", label: "Make a free static code" },
  ],
  "do-qr-codes-expire": [
    { href: "/", label: "Make a static code" },
    { href: "/blog/static-vs-dynamic-qr-codes", label: "Static vs dynamic" },
  ],
  "how-to-design-a-qr-code-that-scans": [
    { href: "/", label: "Open the generator" },
    { href: "/wifi-qr-code-generator", label: "Wi-Fi QR codes" },
  ],
  "static-vs-dynamic-qr-codes": [
    { href: "/", label: "Generate static" },
    { href: "/dashboard", label: "Your dynamic codes" },
  ],
};

/** End-of-post internal links: adjacent guides + the tools they lead into. */
export default function RelatedPosts({ slug }: { slug: string }) {
  const posts = relatedPosts(slug, 2);
  const tools = TOOLS[slug] ?? [{ href: "/", label: "Open the generator" }];

  return (
    <aside className="mt-12 border-t border-zinc-200 pt-6 dark:border-zinc-800" aria-label="Related reading">
      <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-zinc-500">
        <BookOpen className="h-4 w-4" /> Keep reading
      </h2>
      <ul className="mt-4 space-y-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/blog/${p.slug}`}
              className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-200 p-4 text-sm transition hover:border-brand-300 dark:border-zinc-800 dark:hover:border-brand-800"
            >
              <span>
                <span className="font-semibold text-zinc-900 group-hover:text-brand-700 dark:text-zinc-100 dark:group-hover:text-brand-400">{p.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-zinc-500">{p.description}</span>
              </span>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {tools.map((t) => (
          <Link key={t.href} href={t.href} className="btn-secondary px-3 py-1.5 text-xs">
            {t.label} <ArrowRight className="h-3 w-3" />
          </Link>
        ))}
      </div>
    </aside>
  );
}
