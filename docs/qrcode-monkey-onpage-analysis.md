# QRCode Monkey — on-page SEO teardown vs EasyQR

Checked **19 December 2026** by fetching `https://www.qrcode-monkey.com/` (all
content chunks). This documents what the market's best-known free static
generator does on the page, where EasyQR already matched or beat it, the gaps
found, and what was implemented in response. Keyword volumes live in
[`keywords.csv`](seo/keywords.csv); competitor pricing/expiry in
[`seo/competitor-keyword-analysis.md`](seo/competitor-keyword-analysis.md).

## How Monkey structures the page

One URL carries everything:

- **Title:** "QRCode Monkey - The free QR Code Generator to create custom QR
  Codes with Logo". **Meta description:** "Create custom QR Codes with Logo,
  Color and Design for free. This QR Code Maker offers free vector formats for
  best print quality." Every primary keyword — free, custom, logo, vector,
  print quality — is in the head tags.
- **The tool is the page.** The generator occupies the first viewport: 14 type
  tabs (URL, Text, Email, Phone, SMS, vCard, MeCard, Location, Facebook,
  Twitter, YouTube, WiFi, Event, Bitcoin) plus a "More" menu whose items
  (MP3, video, PDF, social media, app store, image gallery, rating, feedback)
  all funnel to the paid sibling product.
- **Below the tool, ~2,000 words of supporting content:** a 4-step "Create
  your custom QR Code with Logo" how-to, six benefit sections (Endless
  lifetime / unlimited scans, QR Codes with Logo, Custom Design and Colors,
  High resolution for Print, Vector Formats, Free for commercial usage), and
  an 8-question FAQ including the "What is a QR code?" definition (Denso Wave,
  1994) and a link to their troubleshooting article.
- **Every download triggers an upsell modal** for QR Code Generator PRO (by
  Bitly) or Bitly itself. The free static tool is the funnel head; dynamic
  codes, statistics and editability are paywalled features of the sibling.

## Feature comparison (verified against the live editor, same date)

| Capability | QRCode Monkey | EasyQR | Verdict |
| --- | --- | --- | --- |
| QR types in the editor | 14 tabs + 8 paywalled "More" types | 12 types | Parity on free types; see "deliberately not copied" |
| Dedicated indexable page per type | **No — hash anchors (#text…) on one URL** | Was 4 of 12 | **Gap — fixed (13 pages)** |
| Logo upload (PNG/JPG/SVG) | Yes, max 2 MB, plus a logo gallery | Yes, max 1.5 MB, own file only | Near parity; gallery not copied |
| Logo background handling | "Remove Background Behind Logo" checkbox | "Logo background & clear dots behind it" toggle | Parity of intent |
| Error correction to 30% (H) with logo | Yes | Yes, set automatically on upload (+ contrast warnings) | Parity — EasyQR also warns live |
| Colour: foreground, background, gradient | Yes | Yes | Parity |
| Eye (finder) colour | Custom eye colour | One colour for frame + ball | **Gap — fixed (separate eye ball colour)** |
| Body/eye shapes | Customisable | 5 dot styles × 3 eye styles | Parity |
| Templates | Template gallery | 4 presets | **Gap — extended to 8** |
| Contrast warning before download | Generic warning text | Live ratio per colour stop, incl. eyes | EasyQR ahead |
| Sizes | Slider, high-res PNG | PNG to 4000px, SVG, JPG, print-ready PDF, clipboard, print | Parity+ (JPG/clipboard/print extra) |
| Vector formats | SVG (full design), PDF/EPS (classic only) | SVG (full design), PDF | EPS not copied — see below |
| Bulk generation | Paywalled ("Bulk Creation") | **Free, client-side ZIP** | EasyQR ahead |
| Scanner page | None on the free site | `/scan` | EasyQR ahead |
| Bitcoin payment codes | Dedicated Bitcoin tab | Payment type — but `bc1…` addresses **failed validation** | **Bug — fixed** |
| Expiry / scan limits / watermark | None (static) | None (static) | Parity — the shared promise |
| Commercial use | Free | Free | Parity |
| Dynamic codes / statistics | Paid sibling funnel | Dormant by owner decision | Deliberate difference |

## Gaps implemented from this analysis

1. **Dedicated landing page for every QR type** — `/text-`, `/email-`,
   `/phone-`, `/sms-`, `/location-`, `/social-`, `/event-` and
   `/payment-qr-code-generator`, each with unique title/description, steps,
   FAQs, HowTo + FAQPage + BreadcrumbList schema, cross-links and sitemap
   entry. This goes one step past Monkey: separate canonical URLs per intent
   instead of hash fragments on a single URL.
2. **`/qr-code-generator-with-logo`** — the "with logo" intent Monkey's title
   targets and our own keyword map already listed as missing. Error
   correction, logo formats and test-scan advice, reusing the real generator.
3. **Homepage:** types grid now lists all 12 types (was 4); title/description
   carry "with Logo" like Monkey's; a "What is a QR code?" FAQ (Denso Wave,
   1994) was added in Monkey's shape but our words. The H1 stays a brand
   statement, not keyword stuffing — deliberate.
4. **Separate finder eye-ball colour** in the style panel, renderer wiring,
   saved-style fallback, and contrast warnings now check eye colours too.
5. **Templates 4 → 8** (Sunset, Ocean, Forest, Plum added — all dark-on-light
   so they pass the contrast check).
6. **Payment validation** accepts `bc1q…`/`bc1p…` (SegWit/Taproot),
   `ltc1…`/legacy Litecoin and raw Solana base58. Previously the form's own
   `bc1q…` placeholder example was rejected by its validator.
7. **BreadcrumbList JSON-LD** on all type pages. Footer now lists every
   generator page; sitemap and link checker cover the new URLs; a test suite
   (`tests/type-pages-seo.test.ts`) guards the inventory against drift.

## Deliberately not copied, and why

- **Hosted file types (MP3/PDF/video/gallery landing pages).** These require
  uploading and hosting user files behind a paid account. EasyQR's static
  generation is deliberately client-side with nothing uploaded; a fake version
  would break that promise, so these stay out.
- **Dynamic codes, scan statistics, bulk-as-upsell.** Monkey funnels to a
  paid sibling at the download moment. EasyQR's positioning (owner decision)
  is free-only presentation with the paid tier dormant; bulk is free here.
- **EPS export.** A legacy format Monkey itself restricts to classic codes
  without design or logo. SVG covers the vector-print job with full design.
- **Stock logo gallery.** Upload-your-own covers the real use case without
  licensing someone else's marks.
- **MeCard type.** A 1990s predecessor of vCard; vCard is a superset.
- **Separate Facebook/Twitter/YouTube tabs.** Our Social type covers all six
  platforms from one form; separate indexable pages per platform would be
  thin duplicates of it.

## Source

- QRCode Monkey homepage (title, meta description, editor, how-to, benefit
  sections, FAQ), fetched 19 Dec 2026: https://www.qrcode-monkey.com/
