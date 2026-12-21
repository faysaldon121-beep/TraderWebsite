/**
 * Competitor facts for the comparison pages.
 *
 * Rules for this file:
 * - Every figure carries the date it was checked and the sources it came from.
 *   Plan terms in this market change monthly; an undated price is a liability.
 * - These are the *vendor's* prices, quoted so a reader can verify them. We have
 *   no price of our own to put next to them (README §11: the paid tier is
 *   unlisted), so the comparison is "what they charge and what happens to your
 *   code" versus "ours is free and static, so nothing happens".
 * - The honest section (`weDoNotDo`) is not optional. Claiming dynamic redirects
 *   we cannot yet run would be the one thing that makes every other claim on the
 *   page worthless.
 */

export interface CompetitorSource {
  label: string;
  url: string;
}

export interface Competitor {
  slug: string;
  /** Vendor name as the vendor writes it. */
  name: string;
  /** Short, neutral description of what the product is. */
  what: string;
  /** One-line verdict, shown under the H1. */
  verdict: string;
  freeTier: string;
  entryPrice: string;
  afterCancellation: string;
  /** Why someone would legitimately choose them. */
  bestFor: string[];
  /** The clauses worth reading twice before printing at volume. */
  watchOut: string[];
  /** When this entry was last checked. */
  checked: string;
  sources: CompetitorSource[];
  faqs: { q: string; a: string }[];
}

export const CHECKED = "4–20 December 2026";

export const COMPETITORS: Competitor[] = [
  {
    slug: "bitly",
    name: "Bitly",
    what: "A link-shortening platform where each QR code is a scannable form of a Bitly short link.",
    verdict:
      "Good software if you already live in Bitly's link dashboard. Expensive per code, and the free plan cannot change a destination after printing — which is the only reason to use a dynamic code at all.",
    freeTier: "2 QR codes per month, with an ad interstitial on scans. Destination cannot be changed. No analytics history.",
    entryPrice: "$10/month, annual billing only (Core): 5 QR codes per month and 30 days of data.",
    afterCancellation:
      "Existing links keep resolving, but creation and destination changes stop at the monthly allowance. Analytics history is capped by tier (30 days on Core, 120 on Growth, 1 year on Premium).",
    bestFor: [
      "Teams already paying for Bitly links who want QR codes in the same dashboard.",
      "Anyone who needs branded short domains across links and codes together.",
      "Buyers who want one vendor, one invoice and a mature API.",
    ],
    watchOut: [
      "The allowance counts codes *created per month*, not codes you own.",
      "Destination edits are metered separately — reported as 5, 20 and 110 per month by tier. Check the vendor's page before you plan a campaign.",
      "Free-plan scans pass through a page that shows an ad before your content.",
    ],
    checked: CHECKED,
    sources: [
      { label: "Bitly pricing", url: "https://bitly.com/pages/pricing" },
      { label: "Scanely comparison, 20 Oct 2026", url: "https://scanely.io/qr-code-generator-pricing" },
      { label: "PermanentQR pricing table, 7 Dec 2026", url: "https://permanentqrcodes.com/blog/qr-code-generator-pricing/" },
    ],
    faqs: [
      {
        q: "Do Bitly QR codes stop working if I cancel?",
        a: "The codes themselves keep resolving, because they are short links. What stops is your ability to create more or change destinations once the monthly allowance is used. Analytics history is also limited by plan.",
      },
      {
        q: "Is there a free Bitly QR code that never expires?",
        a: "Yes, but with limits: two codes a month, no destination changes, no analytics history, and an ad interstitial on scans. Bitly's pricing page lists the free allowance as \"with ads\".",
      },
      {
        q: "What is the cheapest way to get an editable QR code?",
        a: "Bitly's Core plan at $10/month (annual) is one of the cheaper entries, but the codes are metered monthly. If you do not need to edit after printing, a free static code costs nothing anywhere — including here.",
      },
    ],
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator (QRCG by Bitly)",
    what: "The long-standing qr-code-generator.com product, owned by Bitly since 2023 and rebranded QRCG by Bitly in April 2026. The largest site in the category by traffic.",
    verdict:
      "The most complete dynamic-QR product, and the least generous way to start: there is no free dynamic tier at all, only a 14-day trial whose codes deactivate when it ends.",
    freeTier: "No free dynamic tier. A 14-day trial with no card required, after which trial codes are deactivated.",
    entryPrice: "$9.99/month billed annually (2 dynamic codes, 10,000 scans); $19.99 billed monthly.",
    afterCancellation:
      "Dynamic codes keep redirecting for 30 days after the paid period, then scans are sent to a service page until the account is reactivated.",
    bestFor: [
      "Organisations that need bulk creation, an API and 250+ codes with white-labelling.",
      "Buyers who want the category incumbent and do not mind annual billing.",
      "Teams already inside the Bitly ecosystem after the April 2026 rebrand.",
    ],
    watchOut: [
      "Two dynamic codes on the entry plan is the smallest paid allowance of any major vendor.",
      "Advanced ($18.99) and Professional ($49.99) are annual-only.",
      "Anything printed during the trial dies when the trial ends — the exact failure mode people switch vendors over.",
    ],
    checked: CHECKED,
    sources: [
      { label: "QR Code Generator pricing", url: "https://www.qr-code-generator.com/pricing/" },
      { label: "HonestQR comparison, 17 Oct 2026", url: "https://www.honestqr.net/blog/best-qr-code-generator-comparison-2026" },
      { label: "Scanely comparison, 20 Oct 2026", url: "https://scanely.io/qr-code-generator-pricing" },
    ],
    faqs: [
      {
        q: "What happens to QR codes made during the free trial?",
        a: "They are deactivated when the trial ends. Independent comparisons checked in October 2026 report the same behaviour, and the vendor's own FAQ says payment details are needed to continue.",
      },
      {
        q: "Is there a free plan on qr-code-generator.com?",
        a: "Not for dynamic codes. Static codes can be made free on sister site QR Code Monkey, but those cannot be edited after printing and carry no tracking.",
      },
      {
        q: "How long do codes keep working after I cancel?",
        a: "Thirty days past the paid period, according to the vendor's pricing page as reported in October 2026. After that, scans reach a service page rather than your destination.",
      },
    ],
  },
  {
    slug: "qr-tiger",
    name: "QR TIGER",
    what: "A QR platform with unusually broad format support and the only major vendor still offering monthly billing on its entry tier.",
    verdict:
      "The best-value paid entry in the category at $7/month. Its free tier is the one to read carefully: three dynamic codes, but 500 scans each for life, with its logo shown before your content.",
    freeTier: "3 dynamic codes, 500 scans per code for the lifetime of the code, plus a QR TIGER interstitial on every scan.",
    entryPrice: "$7/month or $65/year (Regular): 12 dynamic codes, unlimited scans.",
    afterCancellation:
      "Dynamic codes stop working when the plan expires. The vendor's help centre tells free-tier users to upgrade when the scan allowance runs out.",
    bestFor: [
      "Small businesses that need a dozen dynamic codes and want to pay monthly.",
      "Anyone who needs GS1 Digital Link or a wide range of code types.",
      "Buyers for whom $7/month is the whole budget.",
    ],
    watchOut: [
      "The 500-scan free allowance does not renew — the 500th scan is the last one.",
      "Free-tier scans show QR TIGER's logo before your menu or landing page.",
      "Advanced, Premium and Professional are annual-only on the vendor's FAQ.",
    ],
    checked: CHECKED,
    sources: [
      { label: "QR TIGER pricing", url: "https://www.qrcode-tiger.com/pricing" },
      { label: "PermanentQR comparison, 7 Dec 2026", url: "https://permanentqrcodes.com/blog/qr-code-generator-pricing/" },
      { label: "QRCodeKIT alternatives, 22 Sep 2026", url: "https://qrcodekit.com/alternatives/qr-tiger/" },
    ],
    faqs: [
      {
        q: "Does the free plan's 500-scan limit reset?",
        a: "No. It is a lifetime allowance per code, not a monthly one. Comparisons checked in December 2026 and the vendor's own help centre describe it the same way: when it runs out, the fix offered is an upgrade.",
      },
      {
        q: "Do QR TIGER codes keep working after cancellation?",
        a: "The vendor says dynamic codes stop working once the plan expires. If a code is already printed on a menu or a poster, that means a reprint.",
      },
      {
        q: "Is there a monthly billing option?",
        a: "Yes on the Regular tier only. Advanced, Premium and Professional are billed annually.",
      },
    ],
  },
  {
    slug: "uniqode",
    name: "Uniqode",
    what: "An enterprise-leaning QR platform (formerly Beaconstac) aimed at multi-location brands, with GS1 and compliance features.",
    verdict:
      "Strong if you are buying QR as infrastructure for a big organisation. For a single shop printing a menu, the pricing model is the problem: no monthly billing on any tier, and codes deactivate when you stop paying.",
    freeTier: "Static QR codes only. Dynamic codes come as a 14-day trial.",
    entryPrice: "$9/month billed annually (Essential): 15 dynamic codes and a 60-day analytics window.",
    afterCancellation: "Dynamic codes become inactive when the subscription ends.",
    bestFor: [
      "Multi-location businesses that need seats, roles and organisational controls.",
      "Retail and CPG teams that need GS1 Digital Link codes.",
      "Buyers who value a 30-day money-back guarantee over a free tier.",
    ],
    watchOut: [
      "There is no monthly plan on any tier — annual only.",
      "A custom domain is an add-on priced at $2,000 per domain per year.",
      "Static codes are free but, like all static codes, cannot be edited after printing.",
    ],
    checked: CHECKED,
    sources: [
      { label: "Uniqode pricing", url: "https://www.uniqode.com/pricing" },
      { label: "HonestQR comparison, 17 Oct 2026", url: "https://www.honestqr.net/blog/best-qr-code-generator-comparison-2026" },
      { label: "Scanely comparison, 20 Oct 2026", url: "https://scanely.io/qr-code-generator-pricing" },
    ],
    faqs: [
      {
        q: "Does Uniqode have a monthly plan?",
        a: "No. Its pricing FAQ says monthly billing is not offered; every tier is annual.",
      },
      {
        q: "What happens to my codes if I cancel?",
        a: "Dynamic codes become inactive. Static codes are unaffected because they contain the data themselves.",
      },
      {
        q: "Can I use my own domain?",
        a: "It is an add-on: $2,000 per domain per year according to comparisons checked in October 2026, or included on the Business+ tier.",
      },
    ],
  },
  {
    slug: "qr-code-monkey",
    name: "QR Code Monkey",
    what: "The best-known free static QR generator: no account, unlimited codes, high-resolution vector output, logo upload.",
    verdict:
      "Our closest competitor in spirit, and a genuinely good free generator. The difference is scope, not price: it stops at static codes, so there is no scan data and no way to fix a printed destination.",
    freeTier: "Unlimited static QR codes, no account, no expiry, no scan cap, commercial use allowed.",
    entryPrice: "None — it has no paid tier. Dynamic codes are handed to qr-code-generator.com (QRCG by Bitly).",
    afterCancellation: "Nothing breaks, because every code is static.",
    bestFor: [
      "Anyone who wants a free static code with a logo and does not need tracking.",
      "Print shops generating codes for clients in bulk.",
      "Users who prefer no account and no data collection at all.",
    ],
    watchOut: [
      "A code cannot be edited after printing — a typo means a reprint.",
      "No scan statistics: you cannot tell whether the poster was ever used.",
      "Its dynamic-code handoff lands on a product with no free tier.",
    ],
    checked: CHECKED,
    sources: [
      { label: "QR Code Monkey", url: "https://www.qrcode-monkey.com/" },
      { label: "QRCodeKIT review, 8 Jul 2026", url: "https://qrcodekit.com/news/best-qr-code-generators/" },
      { label: "Trakt comparison, 13 Nov 2026", url: "https://www.trakt.pro/articles/best-qr-code-generator" },
    ],
    faqs: [
      {
        q: "Is QR Code Monkey really free?",
        a: "For static codes, yes: unlimited, no account, no watermark, no scan cap. There is no paid tier and no dynamic-code service of its own.",
      },
      {
        q: "Can I edit a QR Code Monkey code after printing?",
        a: "No. Static codes contain the data itself, so changing the destination means making and printing a new code.",
      },
      {
        q: "How is EasyQR different?",
        a: "Same free, no-account, no-watermark approach, with twelve code types, PNG up to 4000px, true vector SVG and print-ready PDF, plus a live contrast check that warns you before you print something unscannable.",
      },
    ],
  },
];

export const competitor = (slug: string) => COMPETITORS.find((c) => c.slug === slug);

/** What we honestly do not offer yet — shown on every comparison page. */
export const WE_DO_NOT_DO = [
  "Editable destinations after printing (dynamic redirects). The live deployment has no database, so a short link would break the promise.",
  "Scan analytics — country, device, time of day. Without dynamic codes there is nothing to count.",
  "An API, custom domains, seats or organisational controls.",
];
