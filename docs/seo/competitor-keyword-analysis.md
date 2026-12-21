# EasyQR — Competitor & Keyword Analysis

**Prepared:** 19 December 2026 · **Market:** English-language, primarily US/UK/global
**Scope:** QR code generator niche · **Site analysed:** this repository (EasyQR, pre-launch, no domain traffic yet)

---

## 0. How to read this document (data provenance)

Every number below is tagged with where it came from and when. Nothing here is invented; where a figure
could not be verified it is marked **n/a** rather than estimated into existence.

| Confidence | Meaning | Sources used |
| --- | --- | --- |
| **Measured** | Live query I ran on 19 Dec 2026 | Google Autocomplete (`suggestqueries.google.com`, `client=firefox`, `hl=en`) |
| **Reported (high)** | Third-party SERP tool data, quoted with a date | Ahrefs, Semrush, Similarweb pages surfaced in search; Ahrefs keyword table (17 Dec 2026), Semrush US (Aug/Oct 2026) |
| **Reported (medium)** | Public DataForSEO export quoted in a GitHub PR; consistent with the cluster sizes above | `github.com/baronunread/rdyrct` PR #424 (US, Oct 2026) |
| **Reported (low / verify)** | Vendor-comparison blog or competitor marketing copy | comparison roundups, Trustpilot aggregates quoted second-hand |

**Three caveats that matter before you spend money:**

1. **US head-term volume disagrees wildly between tools.** Ahrefs reports `qr code generator` at **538K/mo**;
   Semrush reports **1.83M–2.74M/mo**. That is a 3–5× spread. Treat the head term as "very large" and do not
   build a budget on a single number.
2. **Search volume ≠ traffic.** Ahrefs' own analysis puts `qr code generator` at 1.03M searches but **713K
   traffic potential** (ratio 0.69), because Google's own QR widget and AI answers absorb clicks. Ranking #1
   does not deliver #1 volumes.
3. **No paid API was used.** This sandbox has no Ahrefs/Semrush/DataForSEO key, and Google's own tools
   (Keyword Planner, Search Console) require a verified property. When the site has a domain, GSC becomes the
   only *first-party* truth — see §8.

---

## 1. Executive summary

**The head term is not the business.** `qr code generator` is KD 90 against an incumbent with DR 83, 11.6K
referring sites, 7.8M monthly visits and the #1 position. A new domain will not take it in year one, and the
SERP is being eaten by Google's own QR widget plus AI Overviews.

**The winnable market is the objection cluster.** The single strongest live signal in this niche is that
searchers are actively trying to escape the incumbents' business model:

> Google Autocomplete for `free qr code generator no expiration` (measured, 19 Dec 2026) returns:
> `no sign up` · `no subscription` · **`reddit`** · `unlimited scans` · `with logo` · `no ads` · `no expiration date`

A user typing "reddit" is a user reading complaint threads before choosing. That is a purchase-intent query
wearing a research costume — and **EasyQR's product is literally the answer**: codes rendered in the browser,
no account, no watermark, no server that can switch a printed code off.

**Second-best opportunity: brand-alternative pages.** `qr code monkey` (49,500/mo, **KD 9**) + `qrcode monkey`
(22,200/mo, **KD 4**) + `qr monkey` (11,000/mo, KD 1–2) is roughly **80K/mo at near-zero difficulty**, with
autocomplete confirming commercial sub-intents: `pricing`, `reviews`, `reddit`, `safe`, `how long does it last`.

**Third: type and scanner pages.** Wi-Fi / vCard / WhatsApp / business-card terms sit at KD 3–20 while we
already ship working, genuinely better pages than most of what ranks.

**What we must NOT do:** write another "what is a QR code" article and expect traffic. Informational queries
here are being consumed by AI Overviews; every useful informational page should exist as a supporting asset that
links to a tool page, not as the destination.

---

## 2. Market structure & traffic (reported, high confidence)

| Site | Model | Monthly visits | Organic search | Authority signal | Source / date |
| --- | --- | --- | --- | --- | --- |
| **me-qr.com** | Ad-supported dynamic, huge in non-US | **35.6M** | 880K | Semrush AS 64 | Semrush, Aug 2026 |
| **qr-code-generator.com** (Bitly "QRCG") | Freemium → annual plans | **7.82M** | **1.87M** | **DR 83**, 11.6K referring sites | Semrush Aug 2026 / Ahrefs Oct 2026 |
| **qrfy.com** | Paid-first, agressive ads | **1.91M** | 375K (+113% MoM) | — | Semrush, Oct 2026 |
| **qrcode-monkey.com** | Free static, no dynamic | 1.5–2.4M | 1.5M | — | Ahrefs/Semrush, Oct 2026 |
| **the-qrcode-generator.com** | Free static + ad-supported dynamic | 1.5M | 1.5M | — | Ahrefs, Oct 2026 |
| **myqrcode.com** | Paid-heavy (25% Google Ads) | 999K | 80K | — | Semrush, Oct 2026 |
| **qr.io** | Single $39.99/mo plan | ~2M | 276K | — | Similarweb/Ahrefs, 2026 |
| **hovercode.com** | 3 free dynamic, then paid | 247K | 128K (+16%) | — | Semrush, Aug 2026 |
| **EasyQR (us)** | Free static/client-side + limited dynamic | 0 (pre-launch) | 0 | new domain | — |

**Reading of the market:** it is a *two-tier* niche. Giants own the head term through sheer domain authority
and paid search (qrfy spends heavily on Google Ads; myqrcode gets a quarter of traffic from paid). Everyone
else survives on **type pages, use-case pages and long-tail product queries** — exactly where a new domain can
compete on quality and honesty rather than links.

**Directory of demand** (measured autocomplete, 19 Dec 2026) confirms users search by *task*, not by category:

- `qr code for` → `wedding pictures` · `google form` · `google reviews` · `instagram` · `website` · `amazon wish list` · `rick roll`
- `how to make a qr code` → `on canva` · `for a link` · `for facebook page` · `on google docs` · `in word`

Every one of those is a page with a working tool at the top. Most incumbents answer them with a blog post and
an ad.

---

## 3. Competitor teardown — where they are weak

Prices verified from vendor pricing pages as re-quoted by comparison roundups, **checked 4 Dec 2026** unless noted.

| Competitor | Free tier | Entry paid | Expiry / kill-switch behaviour | Their weakness we can attack |
| --- | --- | --- | --- | --- |
| **QRCG (qr-code-generator.com, Bitly)** | **No free dynamic** — 14-day trial only | Starter **$119.88/yr** ($9.99/mo billed yearly) = **2 dynamic codes** | Dynamic codes **deactivate when the trial ends** and point at a service page | ~9,300 Trustpilot reviews at **1.3/5** (reported by a competitor; verify). Trial-expiry deactivation is the #1 complaint in every roundup. Annual-only billing, $111–180 commitments |
| **Bitly** | 2 QR codes/**month**, with ads | Core **$10/mo annual** = 5 codes/mo | Codes keep working after downgrade | **Destination edits are metered** (5 / 20 / 110 per month by tier). 30-day analytics on Core. QR is a bolt-on to link shortening |
| **QR Tiger** | 3 dynamic, **500 scans each**, popup on scans | Regular **$7/mo** (12 codes) | Codes stop on plan expiry | Scan-capped free tier; popup on every scan; annual-only above Regular |
| **QR.io** | **None** (7-day trial) | **$39.99/mo** or **$350/yr** | Trial expiry → "Deactivated" page (independently observed 8 days after creation) | Most expensive single tier in the niche; 7-day window; agency pricing for a simple tool |
| **Flowcode** | 2 codes, analytics capped at 500 scans | **$25/mo billed annually** | Codes keep scanning; you can only manage your 2 newest | Analytics ceiling; Growth tier $250/mo; design-first, tool-second |
| **Hovercode** | 3 dynamic, unlimited scans, no watermark | **$12/mo** (100 total) | First 3 codes stay active, rest inactive | Decent free tier — the closest honest competitor; we still differ on client-side generation + domain ownership |
| **QRCodeChimp** | 10 dynamic, **1,000 scans/mo** total | **$6.99/mo** annual = 50 codes | Codes beyond last 10 pause on downgrade | Scan metering; annual-only entry |
| **QRCode Monkey** | **Unlimited free static + SVG/PDF/EPS** | No dynamic product | Static only — never expires | **No dynamic codes, no analytics, no account.** Their free-static promise is exactly our positioning; we add dynamic + analytics |
| **QRStuff** | 10 dynamic, **50 scans/mo**, **expire in 30 days** | $10/mo = 50 codes | Codes expire 30 days after plan ends | Expiring free codes; tiny scan caps |

### The market's real pain (recurring across every independent roundup)

1. **"My printed codes stopped working."** Trial ends → the code on 5,000 menus goes dead. This is the defining
   failure mode of the category, and it is structural: a redirect the vendor controls is a lever to monetise.
2. **Annual-only billing disguised as monthly pricing.** Several vendors quote "$7/mo" that is only available
   paid yearly.
3. **Metered destination edits** (Bitly) — the one thing dynamic codes exist to do.
4. **Scan caps on free tiers** (500 scans, 1,000 total) with no clear warning.
5. **1.3/5 Trustpilot on the category leader** with AI-only support for physical print runs.

**EasyQR's structural counter-position** (we can prove each claim on the page):

- Static codes are **generated in the browser and never touch our servers** → nothing to switch off, ever.
- **No watermark, no scan caps, no expiry** on static codes.
- **3 dynamic codes free, and they don't die** — they pause only if *you* disable them.
- **We publish the trade-off** (dynamic codes need our redirect) instead of hiding it.

That is a legitimate, defensible brand position — "the honest QR tool" — and it maps 1:1 onto the highest-intent
objection queries in §4.

---

## 4. Keyword map

Volumes are **US monthly**, from the sources in §0. `KD` = Ahrefs-style difficulty where reported.
**Status** = whether this repository already has a page.

### 4.1 Head & variants — high volume, mostly unwinnable

| Keyword | Volume | KD | Intent | Action | Status |
| --- | --- | --- | --- | --- | --- |
| qr code generator | 538K (Ahrefs) / 1.83M–2.74M (Semrush) | **90** | tool | Do **not** target directly. Optimise homepage for the *brand + long-tail* subset; earn links so it ranks eventually | ✅ `/` |
| qr code | 279K (Ahrefs) / 135K (Semrush) | n/a | info/tool | Homepage secondary | ✅ `/` |
| free qr code generator | 87K (Ahrefs) / 135K (Semrush) | high | tool | Homepage H2 + dedicated page below | ⚠️ partial |
| qr code generator free | 63K (Ahrefs) | high | tool | Canonical overlap — one page only | ⚠️ partial |
| qr code maker | 35K (Ahrefs) | high | tool | Use as H2 variant, don't build a page | ⚠️ partial |
| qrcode generator | 74K (Semrush) | high | tool | Variant in title/H1 | ⚠️ partial |
| create qr code | 48K (Ahrefs) | n/a | tool | Variant | ⚠️ partial |
| how to create a qr code | 135K (Semrush) | n/a | info | Blog post → links to tool | ❌ |

### 4.2 ⭐ The objection cluster — our real moat

Measured autocomplete tree for `free qr code generator no expiration` (19 Dec 2026):
`no sign up` · `no subscription` · **`reddit`** · `unlimited scans` · `with logo` · `no ads` · `no expiration date`

| Keyword | Volume | KD | Why it matters | Proposed URL | Status |
| --- | --- | --- | --- | --- | --- |
| free qr code generator no expiration | n/a (autocomplete-confirmed, deep suggestion tree) | Low (est. 5–20) | Users are escaping incumbent billing models. Our product *is* the answer | `/free-qr-code-generator-no-expiration` | ❌ **build first** |
| qr code generator no sign up | n/a | Low | Same cluster; we require no login | (H1 variant on the page above) | ❌ |
| qr code generator no ads | n/a | Low | Competitors (ME-QR, Bitly free) show ads on scans | (section on the page above) | ❌ |
| do qr codes expire | n/a | Low | The #1 fear in the category | `/blog/do-qr-codes-expire` | ❌ |
| dynamic qr code free no expiration | n/a | Medium | Highest-value objection: free + permanent | `/dynamic-qr-code` section | ❌ |
| dynamic qr code vs static qr code | n/a | Low | Comparison intent | ✅ `/blog/static-vs-dynamic-qr-codes` | ✅ |
| dynamic qr code cost | n/a | Low | Buying-stage | `/pricing` + comparison table | ⚠️ |
| static qr code generator | n/a | Medium | Explicit static preference | (variant of 4.2 page 1) | ❌ |

### 4.3 ⭐ Brand alternatives — best volume-to-difficulty ratio in the niche

| Keyword | Volume | KD | Sub-intents (autocomplete) | Proposed URL | Status |
| --- | --- | --- | --- | --- | --- |
| **qr code monkey** | **49,500** | **9** | free · reviews · reddit · pricing · safe · **how long does it last** | `/qr-code-monkey-alternative` | ❌ **build first** |
| **qrcode monkey** | **22,200** | **4** | same | (same page, variant) | ❌ |
| qr monkey | 11,000 | 1–2 | brand misspell | (same page) | ❌ |
| qr code generator canva | n/a | high | canva · adobe modifiers | `/qr-code-generator-vs-canva` | ❌ |
| bitly qr code | n/a | high | pricing complaints | `/bitly-qr-code-alternative` | ❌ later |

*Legal note:* comparative "alternative" pages are standard practice; never use the trademark in the domain, in
the logo, or in a way that implies affiliation. Use "alternative" and "compared with" phrasing, and link to them.

### 4.4 Type pages — we already ship four; difficulty is low

| Keyword | Volume | KD | Our page | Status |
| --- | --- | --- | --- | --- |
| wifi qr code | 2,400 | 17 | `/wifi-qr-code-generator` | ✅ |
| wifi qr code generator (+15 variants) | 2,900 each | 20 | `/wifi-qr-code-generator` (good canonical) | ✅ |
| qr code business card | 9,900 | 19 | **Missing dedicated page** — vCard page is close but the slug/angle differs | ❌ |
| vcard qr code | 1,000 | 3–6 | `/vcard-qr-code-generator` | ✅ |
| qr code vcard generator | 1,300 | 3–6 | same | ✅ |
| whatsapp qr code | 1,600 | 1–19 | `/whatsapp-qr-code-generator` | ⚠️ **intent trap — see below** |
| whatsapp qr code generator | 210 | low | same | ✅ |
| bulk qr code generator | n/a | medium | `/bulk-qr-code-generator` (renamed from `/bulk`, 308s) | ✅ existing |
| qr code with logo | n/a | medium | Logo is a feature, no page | ❌ |
| qr code with logo in middle / center | n/a | low | same | ❌ |

**⚠️ WhatsApp intent trap (important):** autocomplete for `whatsapp qr code` is dominated by
`not working`, `scanner online`, `login`, **`transfer chats`**, `not loading on mac`. Those are people trying to
log into WhatsApp Web or migrate a phone — **not** people making a marketing code. Our page must target
`whatsapp qr code generator` explicitly and include a short "this is not your WhatsApp Web login code" section,
or it will rank for traffic that bounces.

### 4.5 Scanner cluster — strong fit for our `/scan` tool

| Keyword | Volume | KD | Notes | Status |
| --- | --- | --- | --- | --- |
| qr code scanner | 201K (Semrush) | high | App intent on mobile; strong on desktop | ⚠️ `/scan` not optimised for it |
| qr code scanner from image | 8,100 | low-ish | Exactly what our upload does | ❌ dedicated H1/section |
| qr code scanner online | n/a | medium | Desktop intent | ❌ |
| qr code scanner for pc / laptop | n/a | medium | High-intent desktop | ❌ |
| bar code scanner / scan barcode | 14,800 / 6,600 | medium | **Barcode ≠ QR** — separate tool, do not conflate | ❌ (out of scope) |

### 4.6 Use-case pages — physical-world intent, high conversion

| Keyword | Volume | KD | Note from autocomplete | Status |
| --- | --- | --- | --- | --- |
| google review qr code | n/a | medium | `free` · `generator` · `stand` · `cards` · `plaque` · `sticker` — many want a **physical object**, we sell a download; be explicit | ❌ |
| menu qr code / restaurant | n/a | medium | `design` · `stand` · **`rant`** — menu-QR fatigue is real; position as "print once, update the link" | ❌ |
| qr code for wedding pictures | n/a | low | Seasonal spike; viral, linkable | ❌ |
| qr code for instagram / facebook page | n/a | low | We support social type | ❌ |
| qr code for google form | n/a | low | Simple URL use case | ❌ |

### 4.7 Informational (support, not primary traffic)

`how to make a qr code` (135K, Semrush) · `how to create a qr code` (135K) · `what is a qr code` · `qr code
size for print` · `qr code error correction` · `why won't my qr code scan`.
Write these as **tight answer pages with the tool embedded**, because AI Overviews will keep the click only if
the page is immediately actionable. One excellent page beats five thin ones.

---

## 5. What this repo already does well — and the gaps

**Already competitive (verified in build):**

- 4 type pages with unique titles, H1, how-to and **FAQPage + HowTo JSON-LD**.
- Working tools behind every page (not content-only), which is the actual ranking factor in this niche.
- Sitemap, robots, canonical URLs, OG image, MDX blog.
- Technical quality: no external fonts/CDNs, 103 kB shared JS, fully responsive, dark mode.

**Gaps found while auditing the build output:**

| # | Issue | Why it matters | Effort |
| --- | --- | --- | --- |
| G1 | All four type pages render as **ƒ (dynamic)** because they call `getSessionUser()` | Slower TTFB, more server cost, weaker crawl efficiency than static HTML | S |
| G2 | `/scan` slug contains none of its target keywords (`qr code scanner from image`). `/bulk` **fixed** — now `/bulk-qr-code-generator` with a permanent redirect from the old path | Free ranking opportunity left on the table | S |
| G3 | No alternative/comparison pages | Best KD-to-volume segment unaddressed | M |
| G4 | No objection page ("no expiration / no sign up") | Highest-intent segment unaddressed | S |
| G5 | Only 2 blog posts, both structural rather than query-targeted | Blog isn't doing keyword work yet | M |
| G6 | No `SoftwareApplication` schema on the homepage/pricing | Rich-result eligibility | S |
| G7 | No Analytics/GSC instrumentation in code (only first-party scan counts) | Cannot measure any of this | S |

**Fix for G1 (concrete):** drop the server-side session read from the four type pages — render
`signedIn={false}` and let the client fetch `/api/me` after hydration (already an endpoint). Pages become static
(`○`), personalisation survives, and Lighthouse/TTFB improves.

---

## 6. Priority plan (ranked by volume × winnability ÷ effort)

| Rank | Action | Target keywords | Est. volume reachable | Effort |
| --- | --- | --- | --- | --- |
| 1 | **`/qr-code-monkey-alternative`** — honest feature/price table, expiry comparison, embedded generator, "switch in 60 seconds" | 49.5K + 22.2K + 11K | ~80K/mo at KD 4–9 | M |
| 2 | **`/free-qr-code-generator-no-expiration`** — the objection page; prove client-side generation, publish competitor expiry policies | objection cluster + long tail | 10–30K/mo, low KD | S |
| 3 | **Static rendering fix (G1)** + keyword-tuned slugs (`/bulk` → keep, add `/bulk-qr-code-generator` canonical target; `/scan` → H1 "QR code scanner from image") | existing pages | compounding | S |
| 4 | **`/dynamic-qr-code`** — explain redirects, publish our free-3-and-they-don't-die policy, comparison table vs QR.io/Flowcode/Bitly | dynamic cluster | 20–50K/mo, medium KD | M |
| 5 | **`/qr-code-business-card`** (9.9K, KD 19) — distinct from vCard page; template angle | business card cluster | ~10K/mo | S |
| 6 | **Use-case set**: `/qr-code-for-google-reviews`, `/menu-qr-code`, `/qr-code-for-wedding-photos` | review/menu/wedding | 5–20K/mo, low KD | M each |
| 7 | **`/qr-code-generator-with-logo`** — logo-specific page with the contrast/ECC rules we already implement | logo cluster (autocomplete-rich) | ~5–15K/mo | S |
| 8 | Blog: `do-qr-codes-expire`, `how-to-make-a-qr-code`, `why-wont-my-qr-code-scan`, `qr-code-size-for-print` | informational → links to tools | supports all | M |
| 9 | Link earning: publish "QR code expiry policy comparison" (data table nobody else has) + open-source the generator | head-term support | indirect | L |

**Do not** start with: a "what is a QR code" pillar, a `/qr-code-generator` duplicate of the homepage, or paid
search on `qr code generator` (CPC ~$1.70, incumbents outbid, tool SERP).

---

## 7. Conversion & positioning implications (product, not just SEO)

The data says the winning angle is **trust**, not features:

1. Put "**Never expires. Generated in your browser.**" above the fold (currently the hero says "free forever · no
   signup", which is close — add the technical proof line).
2. On `/pricing`, publish a **competitor expiry/kill-switch table** — it converts and it earns links.
3. Keep the free tier genuinely useful; the free dynamic codes must not die. Our current model (3 free dynamic,
   pausing only when the owner disables) is a market differentiator to state loudly.
4. The review-code and menu-code audiences want **physical products** (stands, plaques, stickers). Either
   partner/upsell or say plainly "download only" to avoid 4-star reviews for a mismatch.

---

## 8. Measurement plan (how we turn this into real data)

Nothing above is first-party. To replace estimates with facts:

1. **Google Search Console** (free, the only source of truth for *our* rankings): verify domain, submit
   `/sitemap.xml`, then tag the 12 priority URLs with a "Target keyword" so Position/Clicks/CTR land in one view.
2. **GA4 with consent** (the cookie banner already exists; analytics must be gated on "Accept all"):
   - `qr_generated` (type, error level, logo used, has_frame)
   - `qr_downloaded` (format, size_px)
   - `dynamic_created`
   - `scan_page_used` (camera vs upload)
   - `bulk_batch` (rows)
   These map to the product questions the keyword data raises (e.g. does the objection page convert better?).
3. **First-party scan data** is already collected for dynamic codes — it's the only genuinely proprietary
   dataset we own, and a legitimate PR/link asset ("what 10,000 QR scans show about device mix").
4. **Rank tracking**: needs a paid API (DataForSEO ~$0.0006/keyword or Ahrefs/Semrush). If you provide a key, I
   can build a small dashboard that pulls weekly positions for the ~40 keywords in `keywords.csv` and stores them
   in the existing SQLite DB — no new service required.

---

## 9. Source log

- Google Autocomplete API (`suggestqueries.google.com/complete/search?client=firefox&hl=en&q=…`), queried
  19 Dec 2026 for 13 seeds. Raw strings reproduced in §2 and §4.
- Ahrefs keyword data via "Search Volume Is the Wrong Number", SEO for SaaS, 18 Dec 2026 — `qr code generator`
  1.03M volume / 713K traffic potential / KD 90.
- Ahrefs traffic & keyword tables (ahrefstop mirror), Oct 2026 — qr-code-generator.com DR 83, 11.6K referring
  sites, 1.3M search traffic; qrcode-monkey.com 1.5M; the-qrcode-generator.com 1.5M.
- Semrush website overviews, Aug–Nov 2026 — qr-code-generator.com 7.82M visits / 1.87M organic; me-qr.com 35.6M;
  qrfy.com 1.91M / 375K organic (+113%); myqrcode.com 999K; hovercode.com 247K.
- Similarweb, 2023–2026 competitor sets (used only for relative ordering, not absolute claims).
- Pricing table "QR Code Generator Pricing 2027: 10 Tools Compared" (permanentqrcodes.com), prices checked
  4 Dec 2026; cross-checked against Pageloot, QRBench, QRCodeKIT, TheQRCode.io, ScanOrbit roundups (Aug–Dec 2026).
- DataForSEO US volumes quoted in a public GitHub PR (baronunread/rdyrct #424, Oct 2026) — **medium confidence,
  verify with your own pull before budgeting.**

*Third-party pages were read as data only. One source (a GitHub PR) contained instructions aimed at AI agents;
those were ignored — only its keyword table was used, and it is labelled medium-confidence accordingly.*
