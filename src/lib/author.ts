/**
 * The person behind the site.
 *
 * Every field here is supplied by the owner, not invented: a pen name, the role
 * they chose to publish, and the support route that actually works. An About
 * page is the one surface where a fabricated detail costs the whole site its
 * credibility, so anything unknown stays out rather than getting filled in with
 * something plausible.
 *
 * `email` is the single published contact address, supplied by the owner and
 * the only inbox they actually read. Nothing else may be published: the
 * @easyqr.app addresses that used to appear here were never monitored. The
 * issue tracker stays alongside it for public, searchable bug reports.
 */

/** Declared once: the display text and every mailto: derive from it. */
const CONTACT_EMAIL = "Xios.technologies.inc@gmail.com";

export const AUTHOR = {
  /** Pen name used on the About page and on every post byline. */
  name: "faysaldon",
  /** Published role — the owner's own wording. */
  role: "CEO of Al Afin Gaming Record",
  /** Monogram shown instead of a photo. */
  initials: "F",
  aboutPath: "/about",
  /** The only published inbox. Replace here, nowhere else. */
  email: CONTACT_EMAIL,
  /** mailto: with a subject prefilled, so a report arrives labelled. */
  mailto: (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`,
  repo: "https://github.com/faysaldon121-beep/TraderWebsite",
  issues: "https://github.com/faysaldon121-beep/TraderWebsite/issues",
} as const;

/** `19 December 2026` — used for post dates and anything else dated by hand. */
export function longDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
