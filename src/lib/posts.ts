export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingMinutes: number;
  /** Topic clusters — used for related-post scoring and the blog index grouping. */
  tags: string[];
}

export const POSTS: PostMeta[] = [
  {
    slug: "why-wont-my-qr-code-scan",
    title: "Why won't my QR code scan? Six causes, in order",
    description: "Real contrast ratios, module counts and print sizes we measured — plus the fix for each failure, in diagnostic order.",
    date: "2026-12-19",
    readingMinutes: 8,
    tags: ["design", "print", "troubleshooting"],
  },
  {
    slug: "what-a-qr-code-subscription-really-costs",
    title: "What a QR code subscription really costs in 2026",
    description: "Published prices divided by the codes you actually get: the same single code costs $195 to $1,050 over three years.",
    date: "2026-12-19",
    readingMinutes: 7,
    tags: ["pricing", "expiry", "dynamic"],
  },
  {
    slug: "do-qr-codes-expire",
    title: "Do QR codes expire? The honest answer",
    description: "The code didn't expire — the subscription did. How static and dynamic QR codes actually die, and the five questions to ask before printing.",
    date: "2026-12-19",
    readingMinutes: 6,
    tags: ["expiry", "dynamic", "static"],
  },
  {
    slug: "how-to-design-a-qr-code-that-scans",
    title: "How to design a QR code that actually scans",
    description: "Contrast, logo size, error correction and print size — the practical rules behind every QR code that works in the real world.",
    date: "2026-11-04",
    readingMinutes: 6,
    tags: ["design", "print", "basics"],
  },
  {
    slug: "static-vs-dynamic-qr-codes",
    title: "Static vs dynamic QR codes: which one do you need?",
    description: "One can never change, the other can be edited after printing and tells you how many people scanned. Here is when each is the right call.",
    date: "2026-11-18",
    readingMinutes: 5,
    tags: ["dynamic", "static", "basics"],
  },
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

/**
 * Topic-adjacent posts for internal linking: rank by shared tags, then newest.
 * Never returns the post itself, so a page cannot link to itself.
 */
export function relatedPosts(slug: string, limit = 3): PostMeta[] {
  const current = getPost(slug);
  if (!current) return [];
  return POSTS.filter((p) => p.slug !== slug)
    .map((p) => ({ post: p, score: p.tags.filter((t) => current.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .slice(0, limit)
    .map((x) => x.post);
}

/** Posts that mention a given cluster, newest first — used by tool and type pages. */
export function postsByTag(tag: string, limit = 3): PostMeta[] {
  return POSTS.filter((p) => p.tags.includes(tag)).slice(0, limit);
}
