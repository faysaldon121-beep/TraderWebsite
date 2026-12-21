# Competitor analysis and funnel plan

Written 19 December 2026. Every price, limit and statistic below carries the source and the date it was
checked, because plan terms in this market change monthly and a claim without a date is worthless.
Third-party traffic figures are estimates from Similarweb/Semrush-style panels, not audited numbers —
they are used for scale, never for a specific decision.

---

## 0. The short version

1. **We are not competing on features. We are competing on the moment after the download.** Every
   competitor sells the same thing — an editable redirect — and every one of them makes the free tier
   useless for a printed code: a trial that ends, a scan cap, a logo interstitial, or no free dynamic
   tier at all. Our entire wedge is one sentence: *the code you printed keeps working, and we never
   charge you for it.*
2. **We have no measurement.** There is no analytics of any kind in the codebase. We cannot currently
   answer "how many people downloaded a code last week", which means every optimisation below is
   guesswork until that is fixed. This is the first task, not the fifth.
3. **We have 18 indexable URLs and ~4,800 words of prose.** The market leader has roughly 18,000
   keywords and 7.2M monthly visits. Volume is a content-scale problem, but *high-quality* traffic is a
   positioning problem — and that one we can win with about 20 pages, because the comparison queries
   are where buyers are, and we are the only side of the comparison that costs nothing.
4. **The paid tier is now unlisted, so the funnel has no revenue event.** That is fine — the funnel
   target becomes a *completed download* and a *subscriber*, both of which can be measured without
   accounts and without a database.

---

## 1. Market context

| Fact | Value | Source, date |
| --- | --- | --- |
| Global QR code market | $15.23B (2026) → $33.14B (2031), 16.82% CAGR | Mordor Intelligence, via QRCodeChimp statistics page, updated Jul 2026 |
| Dynamic QR share of format revenue | 64.92% (2025), 17.27% CAGR to 2031 | Mordor, same source |
| Scan volume growth | +6.2% year over year, H1 2026 vs H1 2025 | Bitly 2026 QR Code Trends Report (1.9M codes analysed), Nov 2026 |
| Codes created vs scans | Codes created grew far slower than scans — existing printed codes are being used more | Bitly, Mar 2026 |
| US scanning population | 102.6M in 2026 (was 99.5M in 2025) | eMarketer, cited by QR TIGER Dec 2026 |
| Consumer confidence | 58% are confident a QR code is safe to scan; 26% trust them more than a year ago | Uniqode "State of QR Codes 2026", 1,000 US consumers, Oct 2025 fieldwork |
| Marketer intent | 98% say QR has a positive impact; 60% plan to increase use; 44% rank **analytics** as the most important feature; only 12% actually connect scans to revenue | Uniqode, 524 US marketers |
| Trust risk | QR phishing incidents grew 5× between Aug and Nov 2025; 12% of phishing attacks carried a QR code | Uniqode/AOL summary of 2026 statistics, Apr 2026 |
| Regions | Europe +42%, LATAM +40%, APAC +21%, North America +8% scan growth | Bitly, Mar 2026 |

Two things follow.

**Scans are growing faster than code creation.** The demand for a *new* code is not exploding; the
demand for codes that *keep working* is. That is our copy, not our competitor's copy.

**Analytics is what marketers say they want, and almost none of them get value from it.** 44% rank
analytics first, 12% connect it to revenue. Selling "analytics" is a commodity pitch. Selling "this
code will still work in three years, and nothing switches off" is an argument nobody else in the
category can make honestly, because their business model depends on the switch-off.

---

## 2. Competitor matrix

Dynamic codes, entry price and — the column that matters for us — **what happens to a code the customer
already printed**.

| Vendor | Free tier for dynamic codes | Cheapest paid | What breaks when you stop paying | Checked |
| --- | --- | --- | --- | --- |
| **QRCG by Bitly** (qr-code-generator.com) | **None.** 14-day trial, then codes deactivate | $9.99/mo billed annually (2 codes, 10,000 scans); $19.99 monthly | 30 days of redirects after the paid period, then scans hit a service page | 9–20 Dec 2026 (pricing page, Scanely, HonestQR) |
| **QR TIGER** | 3 dynamic codes, **500 scans each, for life** + logo interstitial on every scan | $7/mo monthly (12 codes, unlimited scans) — the only monthly tier | Codes deactivate; help centre tells users to upgrade | 4–7 Dec 2026 |
| **Bitly** (link plans) | 2 QR codes/month, ads interstitial, **destination cannot be changed**, no analytics history | $10/mo annual only (5 codes/month, 30 days data) | Redirects metered separately: 5 / 20 / 110 edits per month by tier | Aug–Dec 2026 |
| **Uniqode** (Beaconstac) | Static only; dynamic is a 14-day trial | $9/mo annual only (15 codes, 60-day analytics) | Codes deactivate on cancellation; custom domain is a $2,000/yr add-on | Oct–Dec 2026 |
| **Flowcode** | 2 codes; analytics stop at 500 scans (the code keeps scanning) | $25/mo annual ($60 monthly) for 50 codes | Terms say codes above the free allowance are archived and redirected to flowcode.com | Aug–Dec 2026 |
| **Hovercode** | 3 dynamic codes, unlimited scans | $12/mo or $120/yr | — (free tier is genuinely usable) | 4 Dec 2026 |
| **QRCodeChimp** | 10 dynamic codes, 1,000 scans/month (pauses until next month) | $6.99/mo billed yearly | — | 4 Dec 2026 |
| **Scanova** | Trial only | $5/mo annual (3 codes); $150 one-time single code | Dynamic codes need an active subscription | 4 Dec 2026 |
| **QR Code Monkey** | Unlimited **static**, no account, no expiry, no analytics, no editing | n/a — hands dynamic users to QRCG | Codes are static, so nothing breaks | Nov 2026 |
| **QRStuff** | 10 dynamic codes, 50 scans/month, **codes expire after 30 days** | $100/yr (50 codes, 200 scans/month) | — | 4 Dec 2026 |
| **QR.io / QRForever / mobiQode** | 3 free (QRLynx, Hovercode-style) to none | $3–$39/mo spread | Varies; QRForever keeps codes alive after the paid period | Oct–Dec 2026 |

**Scale of the leaders** (third-party estimates — direction, not precision):

| Site | Monthly visits | Note | Source, date |
| --- | --- | --- | --- |
| qr-code-generator.com | ~7.2M, 45% from organic search | #1 for "qr code generator", 1.83M search volume, 62% of its traffic from that one phrase | Similarweb May 2026; Semrush Aug 2026 |
| qrcode-monkey.com | ~1.7M | Wins the free-static niche outright | Ahrefs panel, Oct 2026 |
| the-qrcode-generator.com | ~1.5M | Uniqode-owned | Ahrefs panel, Oct 2026 |
| me-qr.com | ~880K | Ad-supported free tier | Ahrefs panel, Oct 2026 |
| qrcode-tiger.com | ~219K total, ~96K organic | Smallest organic footprint of the paid players | Semrush Aug 2026 |

**What this matrix tells us**

1. The head term is unwinnable and not worth trying. "qr code generator" is a 1.83M-volume phrase held by
   a domain with a Domain Rating of 83 and ~11.6K referring sites. We will not out-rank it; we should
   not spend a day pretending otherwise.
2. **Nobody owns the "free forever, no scan cap, no trial" position for dynamic codes.** QR Code Monkey
   owns free *static*. Hovercode is the only paid player whose free tier is generous, and it is a
   small site. That is the gap.
3. **Every competitor's weakness is a sentence we can print.** "Your code stops at 500 scans."
   "Your free code shows their logo before your menu." "Your trial ended and your poster is dead."
   These are not insults; they are the buyer's fear, stated.
4. Their funnel leaks where ours does not: they need an account before value, we do not. They meter the
   one action the product exists to perform, we do not.

---

## 3. Where high-quality traffic actually is

Three intent tiers, in order of what a conversion is worth to us.

**Tier 1 — "fix a printed code" (highest intent, smallest volume).** Queries like *qr code stopped
working*, *qr code expired*, *change qr code destination after printing*, *do qr codes expire*.
These people already have a broken code in their hand. They need an answer and a generator, in that
order. We have two articles that serve this and they are our best-performing content by intent. Every
one of them should end in a working tool, not a subscription pitch.

**Tier 2 — "which generator" (comparison intent, mid volume, highest commercial value).**
*bitly qr code alternative*, *qr tiger free plan limits*, *qr code generator free trial ended*,
*best free qr code generator no watermark*, *qr code monkey vs*. The buyer is one click from a decision,
the decision criteria are price and lock-in, and we win both. We currently publish **zero** pages of
this shape.

**Tier 3 — head terms (huge volume, hopeless).** "qr code generator", "qr code". Ignore for ranking;
do use them as the anchor text in internal links so the tool pages keep their relevance signals.

**Tier 4 — use-case long tail (the compounding tier).** *wifi qr code for airbnb*, *vcard qr code for
business card*, *qr code for restaurant menu*, *qr code for church bulletin*, *qr code for gym
equipment*. Each is a small, steady stream of people who need exactly one code printed this week.
This is where competitors have thousands of templated pages — and where Google's spam policies punish
doorway pages, so we should enter with 10–15 genuinely distinct pages, not 500 clones.

**Our realistic target:** we are not chasing 7.2M visits. A tool site that ranks for Tier 1 + Tier 2 and
200 long-tail phrases at 5–20 visits a day each is 30–100K visits a month of people who are about to
print something. That is better traffic than 500K browsers who never download.

---

## 4. Our position, in one line

> **Free forever, no account, no watermark, no scan cap. The code you print keeps working.**

And the proof section that goes under it on every surface:

- No trial, so nothing can expire.
- No account to create, so nothing is metered.
- No scan cap, because static codes are decoded by the phone, not by our server.
- No watermark, checked in the export code — the PNG is the PNG.

Everything competitors charge for is *either* something we do not need a server for (static codes) *or*
something we cannot offer yet (dynamic redirects, because the deployment has no database). Being honest
about that second half is what makes the first half believable. That is why the dynamic-code marketing
is currently paused rather than rewritten into a promise we cannot keep.

---

## 5. Funnel audit — what exists today

18 indexable URLs (`src/app/sitemap.ts`). The conversion path is entirely client-side.

```
                 ┌─ /                      (home: tool above the fold)
search / share ──┼─ /{url,wifi,vcard,whatsapp}-qr-code-generator   (4 type pages)
                 ├─ /bulk-qr-code-generator
                 ├─ /scan
                 ├─ /blog + 5 posts      (~4,800 words total)
                 └─ /newsletter
                                  ↓
                        type data → live preview → download
                                  ↓
                       (nothing: no event, no follow-up)
```

Leaks, in order of what they cost us:

| # | Leak | Evidence | Cost |
| --- | --- | --- | --- |
| 1 | **No measurement at all** — *partly fixed 19 Dec 2026*: Cloudflare Web Analytics now records page views, referrers and vitals, consent-gated. Download conversion still needs Zaraz | `src/components/analytics.tsx`; no goal tracking exists | we can see which pages attract people, not yet which pages convert them |
| 2 | ~~Consent banner promised analytics that do not exist~~ | `cookie-banner.tsx`, `privacy/page.tsx` | **fixed** — banner and privacy page now name Cloudflare Web Analytics and describe exactly what it collects |
| 3 | **The moment of value is unmonetised** | `download-bar.tsx` writes the file and shows a toast; no follow-up | the one instant where a user is delighted, and we ask for nothing |
| 4 | **Scan page has no path to the generator** | `/scan` decodes and shows heuristics, no "make your own" CTA | a scanning user is a QR-aware user — the cheapest audience we ever get |
| 5 | **Two thin posts** | `static-vs-dynamic` 458 words, `how-to-design` 699 words | they cannot rank and they dilute the two strong ones (1,100–1,460 words) |
| 6 | **No comparison or alternative content** | zero pages targeting buyer-stage queries | the highest-intent traffic in the category is untouched |
| 7 | **No author/about surface** | no `/about`, no named author on posts | tools sites live on trust; trust needs a face |
| 8 | **Structured data stops at FAQ/HowTo** | `page.tsx`, type pages, `post-schema.tsx` | missing `SoftwareApplication` + `Offer` (price 0), which is exactly what an AI answer engine quotes |
| 9 | **Newsletter capture is footer-only** | `site-footer.tsx`, `/newsletter` | it asks before value is delivered, never after |

Nothing here says the product is weak. The generator is genuinely good — client-side, 12 formats,
4000px PNG, real vector SVG, contrast checking, verified by decode tests. The funnel is what is
missing, not the product.

---

## 6. Measurement — the gate for everything else

**Implemented: Cloudflare Web Analytics**, gated twice — a build-time token
(`NEXT_PUBLIC_CF_ANALYTICS_TOKEN`) and the visitor's cookie-banner choice. Decline and the beacon is never
requested. That is deliberate: the site used to claim analytics it did not run, and the fix was to make the
claim true rather than quietly keep it.

What it actually gives us, per Cloudflare's own documentation (checked 19 December 2026):

| Available | Not available |
| --- | --- |
| Page views per URL, top pages | **Custom events** — the FAQ says "not yet", so no goal or funnel step can be recorded |
| Referrer domain, country, device type, browser | **UTM / query strings** — deliberately not logged |
| Core Web Vitals (LCP, CLS, INP) per page | Sessions, paths through the site, or returning-visitor rates |
| Six months of history; unsampled data for 7 days, then ~10% sampling | Per-visitor anything |

Consequences we have to plan around, rather than pretend away:

1. **Download conversion is not measurable with this tool.** Traffic is. So judge a page by its page views and
   referrals, and treat "does this page lead to a download" as unanswerable until Zaraz is enabled.
2. **No UTM means campaign attribution is impossible.** Referrer domain only. Anything that needs to be
   attributed needs a distinct landing page instead of a parameter.
3. **Small referrers disappear after a week.** A source sending five visitors a month is gone once sampling
   kicks in, so capture weekly.
4. **The dashboard's default site setting excludes EEA/UK/Switzerland visitors.** Our consent gate already
   covers the legal side, so choose "Enable" (not "Enable, excluding…") when creating the Web Analytics site,
   or a fifth of the audience is silently missing.
5. **The upgrade path for goals is Zaraz** — free for 1,000,000 events a month on every Cloudflare plan, and it
   has its own consent workflow. Enabling it, and calling `zaraz.track("download", {format, size})` from the
   download handler, is the single change that turns the funnel from "page views" into "page views → download".
   Until then, `tests/analytics-consent.test.ts` fails if anybody adds a `trackEvent()` call that would
   silently no-op.

The event list below is therefore the *target* schema, not something running today:

| Event | When | Why | Works today? |
| --- | --- | --- | --- |
| `tool_view` | generator page view | denominator | yes — it is a page view |
| `type_selected` | user picks URL / Wi-Fi / vCard / … | which formats matter | Zaraz |
| `download` (format, size) | file written | **primary conversion** | Zaraz |
| `bulk_batch` (rows) | ZIP produced | power-user signal | Zaraz |
| `scan_decode` (ok/fail) | `/scan` result | demand for a fix-it page | Zaraz |
| `newsletter_submit` | success/failure | secondary conversion | server-side count in the outbox |

Two rules stay even after Zaraz: nothing that identifies a person, and no event fires unless the banner
recorded consent.

## 7. Experiment backlog, ICE-scored

Impact × Confidence ÷ Effort, 1–5 each. Anything above 8 is worth doing this month.

Status as of 19 December 2026: **1** shipped (Cloudflare Web Analytics, consent-gated), **3** shipped (scan → generator CTA), **5** shipped (`FreeProof` on the four type pages), **6** shipped (`SoftwareApplication` + `Offer`), **11** shipped (mobile pinned download), **4** shipped (five comparison pages at `/compare`).

| # | Experiment | Where | I | C | E | ICE |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Cookieless event tracking + consent gate | new `lib/track.ts`, generator, download bar | 5 | 5 | 2 | **12.5** |
| 2 | Post-download capture: "email me a copy / send me the print checklist" | `download-bar.tsx` → newsletter outbox | 4 | 4 | 2 | **8.0** |
| 3 | `/scan` → "fix or make your own" bridge | `scan/page.tsx` | 3 | 5 | 1 | **15.0** |
| 4 | Four comparison pages (Bitly, QR TIGER, Uniqode, QR Code Monkey) | new `src/app/compare/*` | 5 | 4 | 3 | **6.7** |
| 5 | "Free forever" proof block on all 5 tool pages | shared component | 3 | 4 | 1 | **12.0** |
| 6 | `SoftwareApplication` + `Offer(price 0)` JSON-LD | layout + tool pages | 3 | 4 | 1 | **12.0** |
| 7 | Rewrite the two thin posts to 1,200+ words with real examples | blog | 3 | 3 | 2 | **4.5** |
| 8 | 12 use-case pages (Airbnb Wi-Fi, restaurant menu, business card, gym, church, event check-in…) | new routes, one shared template, unique copy per page | 4 | 3 | 4 | **3.0** |
| 9 | `/about` with a named person, photo, address, and why the site is free | new page | 2 | 3 | 1 | **6.0** |
| 10 | QR-safety hub: phishing data + how to check a code before scanning | `/scan` + article | 3 | 3 | 2 | **4.5** |
| 11 | Sticky download CTA on mobile (thumb-zone) | generator | 3 | 3 | 1 | **9.0** |
| 12 | Exit-intent "what stopped you?" one-question form | tool pages | 2 | 2 | 2 | **2.0** |

**Sequence:** do 1 first (nothing else can be judged without it), then 3, 5, 6, 11 — all one-sitting
changes with no new content — then 2, then 4, then 8.

---

## 8. Content plan for tier 2 (comparison pages)

Each page follows the same skeleton, because the format is the product here:

1. The honest answer in the first 40 words ("X is a good product if you need Y. It will stop your code
   when Z.").
2. A table: free tier, entry price, what happens after cancellation — with the vendor's own wording and
   the date checked.
3. "Who it is right for" — give the competitor a fair win, so the page is not a hit piece.
4. "Who we are right for" — free forever, no account, no watermark, no cap; and state plainly that we
   do not yet offer editable dynamic redirects.
5. Migration reality: printed codes cannot be moved between vendors. Say it. That one sentence is the
   most useful thing on the page and the reason people trust the other four.

Targets, in order: `bitly qr code alternative`, `qr tiger free plan limits`, `qr code generator free
trial expired what happens`, `best free qr code generator no watermark`, `qr code monkey alternative`,
`uniqode pricing alternative`. No volume estimates faked — validate against Search Console once
measurement exists.

---

## 9. Guardrails

- **No doorway pages.** 10–15 use-case pages with genuinely different content, not 500 clones with a
  swapped noun. Google's spam policy on scaled content is explicit, and a penalised clone farm would
  cost us the good pages too.
- **No invented numbers.** Every price and limit in our comparison content must carry "checked on
  {date}" and link the vendor's own page, the way the existing costs article does.
- **No rating schema we have not earned.** No `aggregateRating` until there are real, attributable
  reviews.
- **Do not advertise dynamic codes until a database exists** — the current build would have to break
  the promise. Position against the *category's* caps using static codes, which is true today.
- **Keep the funnel honest.** No fake scarcity, no "3 people are looking at this", no email-wall in
  front of a download that works offline.

---

## 10. Ninety-day plan

| Weeks | Focus | Done when |
| --- | --- | --- |
| 1–2 | Measurement (1), scan bridge (3), free-forever block (5), schema (6), mobile CTA (11), fix the consent copy | we can read downloads per page, and every tool page says the same true thing |
| 3–5 | Comparison pages (4), post-download capture (2) | 4 buyer-stage pages live, subscriber rate per download known |
| 6–9 | 12 use-case pages (8), `/about` (9), rewrite the 2 thin posts (7) | 12 long-tail pages indexed with unique copy |
| 10–13 | Safety hub (10), iterate on whatever the data says | one experiment shipped per week, chosen by measured lift |

Reviewed monthly against: downloads per 1,000 tool views, newsletter rate per download, and the number
of keywords in the top 20 for Tier 1 and Tier 2 queries. No vanity metrics.
