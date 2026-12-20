# EasyQR design system — "ink & paper"

The constraints behind every visual decision on this site, and the reasons. If a change contradicts
something here, change this file first, deliberately.

Written 19 December 2026, replacing the previous look (violet accent, Inter, a card around every
section).

---

## 1. What we were fixing

The first pass looked like the default output of an AI coding tool, because it was: a violet ramp on
white, Inter at 700 for every heading, a centred hero, six identical icon cards, and a gradient
"Most popular" pill. Those are not style choices, they are the statistical centre of a training
distribution — documented openly by the vendors themselves, who call it *distributional
convergence*: with no constraints, a model returns the most frequent pattern in the data it learned
from ([falia.co](https://falia.co/en/insights/web-design/spot-ai-built-website/), Oct 2026;
[regards.design](https://www.regards.design/blog/make-website-look-less-vibe-coded), Oct 2026).
Tailwind's own author has apologised for seeding that distribution with `bg-indigo-500`
([dev.to](https://dev.to/alanwest/why-ai-built-websites-look-the-same-blame-tailwinds-indigo-500-3h2p),
Mar 2026).

The widely-observed tells, all of which this site previously had:

| Tell | Where it was | Replaced with |
| --- | --- | --- |
| Violet/indigo gradient wash | home hero, type-page headers | flat paper, one accent |
| Inter (or system-ui) for everything, at 800 | all headings | serif display face, weight 600 |
| Centred hero and centred section intros | home, pricing, blog index | left-aligned, single reading column |
| Three-to-six identical cards | features, steps, guides, types | numbered rows on hairlines |
| Gradient "Most popular" pill | pricing | rule + "Recommended" label + more space |
| A card around every section | everywhere | rules, grids and space; cards only for a real object |
| Soft shadow on each card | `.card`, buttons, header | 1px rules; no shadows except the sticky header |

## 2. Colour

Three roles, and the accent is only allowed in three places.

| Token | Value | Role |
| --- | --- | --- |
| `paper` | `#FAF9F6` | page background (light) |
| `card` | `#FFFFFF` | raised surface, only when something is an object |
| `ink` | `#16181B` | primary text — **16.9:1** on paper |
| `zinc-600` | `#5E5C55` | secondary text — **6.1:1** |
| `zinc-400` | `#A8A49A` | disabled/decorative only — 3.2:1, never body copy |
| `brand-600` | `#B3400A` | the single accent — **5.5:1**, passes AA for text and white-on-accent |
| `zinc-950` | `#141517` | dark-mode paper |

**The accent may only be:** a primary action, an inline link, and a focus ring. Not for decoration,
not for card tinting, not for section backgrounds, not for two competing elements in one view. It is
a burnt orange because QR codes are a print artefact — and because orange is outside the band every
generated site lands in.

The `zinc` ramp is remapped to warm neutrals in `@theme`. That is deliberate: existing markup keeps
working and inherits paper tones instead of blue-grey, which is why the whole app re-skinned from
one file.

## 3. Type

Three families, three jobs, no fourth:

- **Display** (`--font-display`): Iowan Old Style → Palatino → Georgia. Headings only. A serif says
  *printed matter*, which is what the product makes. Weight 600, tracking `-0.02em`, line-height 1.1.
- **Sans** (`--font-sans`): system UI stack. Body, labels, buttons, tables. No webfont request, no
  Inter.
- **Mono** (`--font-mono`): payloads, CSV, row numbers, limits.

Scale (modular, ~1.25, named by role): `12 / 13 / 15 / 16 / 17 / 20 / 26 / 34 / 52` px. Body is
16px with `1.55` line-height in UI and `1.7` in prose. Headings are fluid via `clamp()` so no
breakpoint ever produces a 3-line headline. Prose measure is capped at **68ch** (guidance: 45–75,
[netguru](https://www.netguru.com/blog/best-practices-ui-web-design), Nov 2026).

Rules: never size hierarchy with `font-size` alone — weight, colour and space do most of the work.
Headings use real `h1`→`h2`→`h3` levels; visual size never substitutes for document structure.

## 4. Space, shape, depth

- **4px base, 8px rhythm.** Section padding is `64px` mobile / `80–96px` desktop — triple the old
  `56px`, because cramped sections are the second-most-common generated-page tell.
- **Radii:** `3px` inputs, `4px` buttons, `6px` surfaces. Pills are reserved for status badges.
  A single radius everywhere is itself a tell.
- **Depth:** one 1px rule at 1 opacity. No `box-shadow` on cards or buttons — shadow implies a
  floating object, and a QR code is not floating.
- **Borders over tints.** Dividers group content; tinted panels only for genuine state (success,
  warning, error).

## 5. Interaction and accessibility

- **Focus is never removed.** `:focus-visible` = 2px accent outline with a 2px offset, on light and
  dark. Focusable elements are kept clear of the sticky header.
- **Targets:** 44px minimum for anything tappable (`min-height: 2.75rem` on `.btn-*`, `.input`,
  nav items, accordion summaries). WCAG 2.2 SC 2.5.8 asks for 24px; we use the platform number.
- **States:** every interactive element ships default / hover / focus / active / disabled. Buttons
  do not scale or shrink on click — motion is feedback, not decoration.
- **No hover-only information.** Everything revealed on hover is also visible without it.
- **Motion:** transitions are colour-only, 150ms. `prefers-reduced-motion` disables animation
  globally. Nothing animates on scroll.
- **Contrast budget:** body ≥ 4.5:1, large text ≥ 3:1, borders ≥ 1.3:1 against adjacent surfaces
  (decorative), focus ring ≥ 3:1.

## 6. Components

| Component | Rule |
| --- | --- |
| `.btn-primary` | accent fill, white text. One per view. |
| `.btn-secondary` | 1px ink-ish border, no fill. The default for most actions. |
| `.btn-ghost` | text only, for tertiary actions and icon buttons. |
| `.card` | only when the thing is an object (a saved code, a scan log). Never as a section wrapper. |
| `.input` | 44px tall, 1px border, accent border on focus, `aria-invalid` → red border. Label above, hint below, error below that. |
| `.eyebrow` | 11px caps, `0.14em` tracking. Opens a section; used once per section, never twice in a row. |
| `.badge` | `4px` radius caps, for status only (`Example`, `Recommended`, `Paused`). |
| `.tnum` | tabular numerals for prices, counts and table columns. |

## 7. Layout

- Container: `max-width: 72rem`, gutters `20px` → `32px`.
- Marketing sections alternate between a **two-column editorial** layout (label column + content
  column) and **full-width hairline lists**. Nothing is centred except genuinely symmetric
  comparisons.
- The generator is a **workbench**: a labelled frame (`Live editor`) with the tool inside, sticky
  preview on desktop, stacked on mobile.
- Grid lists (types, guides) are drawn as a single bordered grid with 1px gaps, so they read as a
  table of contents rather than four floating cards.

## 8. Naming

`EasyQR` — one word, capital E, capital QR, never "Easy QR" in prose or "EASYQR" in a wordmark.
The mark is a 3×3 grid of squares rendered in the accent, not an icon font glyph.

## 9. Checking a change

1. Squint test: exactly one thing should dominate each viewport.
2. Tab through: every stop visible, in reading order, never under the header.
3. Zoom to 200%: nothing clips (no fixed heights anywhere).
4. Grep test: `grep -rn "bg-gradient\|shadow-md\|rounded-3xl\|font-extrabold" src` should return
   nothing.
5. Contrast: body text ≥ 4.5:1 — the QR contrast helper in `src/lib/qr-style.ts` is the same maths.
6. Measure: blog prose ≤ 68ch at 1440px wide.

## 10. Icons, not emoji

Emoji were used once — as the glyph for each of the twelve QR types in the picker. They were
removed on 19 December 2026 for three reasons:

1. **They are not ours.** The same emoji renders as a different picture on iOS, Android, Windows and
   Linux, so the picker looked like four different products depending on the device.
2. **They cannot take a style.** Lucide icons inherit `currentColor` and a 1.75px stroke, so they
   invert correctly on the active tab and match every other icon in the app.
3. **They carry tone.** 📞 and 🟢 read as playful; this product is a printing tool.

Icons live in `src/components/qr-type-icon.tsx`, mapped one-to-one to `QrType`. The mapping is kept
out of `src/lib/qr-data.ts` deliberately: that module formats payloads and is imported by tests and
Node scripts, which must not pull in a React icon set.

**Rule:** icons come from `lucide-react` only, at `1.75` stroke, sized `3.5`/`4`/`5` (14/16/20px),
and always `aria-hidden` when the adjacent text already names the action. Emoji are not used in
product UI, marketing pages, toasts or empty states.
