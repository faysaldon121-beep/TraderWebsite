import { siteUrl } from "@/lib/site";
import { AUTHOR } from "@/lib/author";

const SITE = siteUrl();

/** BlogPosting structured data for an MDX post. */
export default function PostSchema({ title, description, slug, date, minutes }: { title: string; description: string; slug: string; date: string; minutes: number }) {
  const json = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: date,
    dateModified: date,
    timeRequired: `PT${minutes}M`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE}/blog/${slug}` },
    // A named person, linked to /about. "Organization: EasyQR" told a search
    // engine nothing it could verify.
    author: { "@type": "Person", name: AUTHOR.name, jobTitle: AUTHOR.role, url: `${SITE}${AUTHOR.aboutPath}` },
    publisher: { "@type": "Organization", name: "EasyQR", url: SITE },
    inLanguage: "en",
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />;
}
