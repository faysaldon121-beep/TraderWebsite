import Link from "next/link";
import PostSchema from "@/components/blog/post-schema";
import { AUTHOR, longDate } from "@/lib/author";

/**
 * Byline + date above every article, with the BlogPosting schema alongside.
 *
 * The byline is a real, named person with a link to `/about`, because that is
 * what both readers and search engines check when a site's whole argument is
 * "this code will still work in three years".
 */
export default function PostHeader({
  title, description, slug, date, minutes,
}: {
  title: string;
  description: string;
  slug: string;
  date: string;
  minutes: number;
}) {
  return (
    <>
      <PostSchema title={title} description={description} slug={slug} date={date} minutes={minutes} />
      <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-zinc-200 pb-5 not-prose dark:border-zinc-800">
        <span
          aria-hidden
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-zinc-300 bg-paper font-display text-sm font-semibold text-brand-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-brand-400"
        >
          {AUTHOR.initials}
        </span>
        <p className="text-sm leading-tight text-zinc-600 dark:text-zinc-400">
          By{" "}
          <Link href={AUTHOR.aboutPath} className="font-semibold text-zinc-900 underline-offset-2 hover:underline dark:text-zinc-100">
            {AUTHOR.name}
          </Link>
          , {AUTHOR.role}
          <span className="mt-0.5 block text-xs text-zinc-500">
            <time dateTime={date}>{longDate(date)}</time> · {minutes} min read
          </span>
        </p>
      </div>
    </>
  );
}
