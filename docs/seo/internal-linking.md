# Internal linking — design, map and guardrail

Companion to [`competitor-keyword-analysis.md`](./competitor-keyword-analysis.md). That document
found the keyword opportunities and two structural gaps in the site (G2: tool slugs with no
contextual links, G3/G4: no alternative or objection pages). This one fixes the linking underneath
them, so every page that exists can be reached through **content**, not just the footer.

Last measured: **19 December 2026**, against a local production build.

---

## 1. Why contextual links, not just navigation

Every page on the site already had 16 inbound links from the sitewide footer. That number is
worthless for ranking purposes: footer links appear identically on every page, so they pass
authority but no topical signal, and they tell a crawler nothing about which page is the
destination for which question.

The metric that matters is **contextual inbound links** — `<a>` elements inside the page body,
outside `<header>` and `<footer>`. Before this work the site had:

| Page | Contextual inbound links | Problem |
| --- | --- | --- |
| `/bulk` (now `/bulk-qr-code-generator`) | **0** | Orphan. Reachable only from the footer, invisible to content discovery |
| `/scan` | 0 | Orphan |
| `/pricing` | 1 | Effectively an orphan (a single banner on the home page) |
| All 5 blog posts | 0 | Nothing on the site linked to any article except the `/blog` index |

That is the classic shape of a site where pages are built one at a time and never wired together.

## 2. The three layers

**Layer 1 — sitewide navigation (authority, no relevance).** Header and footer. Added a "Guides"
column to the footer with four articles, so the blog is one click from every page. This is a
convenience layer; it is deliberately not counted in the measurements below.

**Layer 2 — contextual links (relevance).** Hand-placed links inside body copy, each with anchor
text describing the destination's job. These are the links that carry meaning:

- **Home → blog.** A "Before you print" strip with three guides (expiry, cost, scanning), placed
  just below the type picker, where a user is deciding what to make.
- **Type pages → blog.** Each of the four `*-qr-code-generator` pages has a `reading` array in its
  config, rendered as a two-card "Related reading" block plus the existing generator chips.
- **Tool pages → blog.** `/scan` links to the troubleshooting article; `/bulk-qr-code-generator` links to the
  scanning and pricing articles; `/pricing` links to the cost comparison.
- **Blog → tools.** Every post ends with two "keep reading" cards *and* two tool buttons, resolved
  from a per-post `TOOLS` map in `src/components/blog/related-posts.tsx`.
- **Blog → blog.** In-body cross-links between articles that answer halves of the same question,
  plus tag-scored related posts.

**Layer 3 — generated relations (maintenance).** `relatedPosts(slug)` in `src/lib/posts.ts` scores
the other posts by shared tags, tie-breaking newest-first, and never returns the current post. New
articles inherit sensible relations from their tags alone; nobody has to remember to edit five
files.

## 3. The map

```
                    ┌──────────── home ─────────────┐
                    │ type picker · guides strip    │
                    └──┬────────┬───────────┬───────┘
        ┌──────────────┘        │           └──────────────┐
        ▼                       ▼                          ▼
  4 type pages     /bulk-qr-code-generator  /scan  /pricing   /blog index
  (URL, Wi-Fi,            │       │       │               │
   vCard, WhatsApp)       │       │       │               ▼
        │                 │       │       │       5 articles
        └─────────────────┴───────┴───────┘        │  (each links 2 posts
                     reading strips ───────────────┘   + 2 tools)
```

Direction of travel:

- **Question → tool.** Every article about expiry, cost or scannability ends at the generator, the
  pricing page or the scanner.
- **Tool → question.** Every tool page that leaves a user wondering ("did I print this at the right
  size?", "will this survive my subscription?") links to the article that answers it.
- **Article ↔ article.** Only between posts that genuinely answer adjacent halves of one question:
  expiry ↔ cost, scan failure ↔ design rules, static vs dynamic ↔ expiry.

## 4. Measured result

`npm run check:links` against the running site, 19 December 2026:

| Contextual inlinks | Page |
| --- | --- |
| 3 | `/bulk-qr-code-generator` |
| 2 | `/scan` |
| 4 | `/pricing` |
| 4 | `/blog/how-to-design-a-qr-code-that-scans` |
| 4 | `/blog/static-vs-dynamic-qr-codes` |
| 5 | `/whatsapp-qr-code-generator`, `/url-qr-code-generator`, `/signin` |
| 6 | `/blog`, `/vcard-qr-code-generator` |
| 7 | `/wifi-qr-code-generator`, `/blog/what-a-qr-code-subscription-really-costs` |
| 8 | `/blog/do-qr-codes-expire`, `/blog/why-wont-my-qr-code-scan` |
| 12 | `/` |

16 internal targets, **14 with varied anchor text**, **0 orphans**, 0 broken links.

Anchor variety matters as much as volume. The same URL is reached through different phrases, e.g.
`/bulk` ← *"Generate a batch from a CSV"*, *"make a batch"*, *"Bulk static generation"*; `/pricing`
← *"See pricing"*, *"compare plans"*, *"Need 1000? Go Pro"*. Exact-match repetition ("click here",
"best QR generator" ×40) is the pattern Google discounts; descriptive variety is what reads as
natural language to both users and the index.

## 5. The guardrail

`scripts/check-links.mjs` crawls the site, strips `<header>` and `<footer>`, and fails the process
when:

1. a listed page has **no contextual inbound link**,
2. a discovered internal link returns **4xx/5xx**,
3. a listed page is unreachable.

```bash
npm run dev            # in one terminal
npm run check:links    # in another → exit 1 on any orphan or broken link
BASE=https://easyqr.app npm run check:links   # check production
```

Add any new marketing page to the `PAGES` array in the script the same day you create it. A page
that is not in the array cannot be flagged as an orphan, so silence is not proof of health — the
list is the contract.

`tests/posts.test.ts` covers the other silent failure mode: a typo'd slug in a `reading` array or a
`TOOLS` map renders an empty card rather than an error. The tests assert that every referenced slug
resolves, that related posts never include the current post, and that no MDX file exists without a
registry entry.

## 6. Rules for the next page

1. **Every new page gets at least two contextual inbound links before it ships** — one from the
   nearest hub (a type page, a tool page or the home page) and one from a topically adjacent
   article. Then add it to `PAGES` in `check-links.mjs`.
2. **Anchor text describes the task, not the keyword.** "Do QR codes expire?" beats "QR code
   generator" for the same reason a menu beats a billboard.
3. **One link per ~100 words.** Two dozen links on a 600-word page is a navigation menu wearing a
   paragraph.
4. **Never link a page to itself** — `relatedPosts()` enforces this for the blog; hand-written
   blocks must follow it.
5. **Link the objection, not the feature.** The site's advantage is that printed codes survive.
   Every commercial page should have one path to `do-qr-codes-expire`.
6. **Run `check:links` before every deploy**, and `npm test` — both are cheap and both catch the
   one mistake that ships silently.

## 7. Known gaps

- **`/dashboard` has one contextual inlink** (from `static-vs-dynamic-qr-codes`). That is
  intentional: it redirects signed-out visitors to `/signin`, so it has no crawl value.
- **`/privacy` and `/terms` are footer-only.** Correct for legal pages; do not add body links.
- **The four type pages still render as `ƒ` (dynamic)** because they call `getSessionUser()` for
  the generator's signed-in state. This is a rendering-efficiency issue (G1 in the analysis), not a
  linking one — the links themselves are static and appear in the initial HTML.
- **No alternative or objection landing pages yet** (G3/G4). When `/qr-code-monkey-alternative` and
  `/free-qr-code-generator-no-expiration` ship, they must be added to `PAGES` and linked from the
  cost and expiry articles respectively — those two posts are the natural parents.

## 8. Renames

`/bulk` became `/bulk-qr-code-generator` on 19 December 2026 — the page is a generator, and the
slug should say what people search for. The old path 308-redirects (see `next.config.mjs`), so the
keyword equity and any external bookmarks survive. When a page changes URL again:

1. Add a `redirects()` entry rather than deleting the route.
2. Update the `PAGES` list in `check-links.mjs`, `src/app/sitemap.ts`, and every hand-written link.
3. Re-run `npm run check:links` — the old path should appear as a redirect, not a 404.
