import contentJson from '@/data/content.json';

/** Business info — public-facing, sourced from the live site scrape. */
export const BUSINESS = contentJson.business as {
  name: string;
  tagline: string;
  footerTagline: string;
  paymentMethods: string[];
  phone: string;
  phoneHref: string;
  whatsapp: string;
  email: string;
  city: string;
  country: string;
  freeShippingOver: number;
  warranty: string;
  returnDays: number;
  socials: Record<string, string>;
};

export const SITE_PAGES = contentJson.pages as {
  about: string;
  contact: string;
  privacy: string;
  returns: string;
  terms: string;
};

/** Split scraped plain text into paragraphs for rendering. */
export function toParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n|\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}
