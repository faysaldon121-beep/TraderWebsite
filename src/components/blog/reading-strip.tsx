import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPost } from "@/lib/posts";

/**
 * Compact internal-link block for tool pages (scanner, bulk, pricing).
 * Titles and descriptions come from the post registry, so they never drift.
 */
export default function ReadingStrip({
  slugs,
  heading = "Related reading",
  note,
}: {
  slugs: string[];
  heading?: string;
  note?: string;
}) {
  const posts = slugs.map((s) => getPost(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (posts.length === 0) return null;

  return (
    <section className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800" aria-label={heading}>
      <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{heading}</h2>
      {note && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{note}</p>}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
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
    </section>
  );
}
