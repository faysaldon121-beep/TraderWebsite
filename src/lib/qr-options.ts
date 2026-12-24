/**
 * Options for `qr-code-styling`, built from our own style model.
 *
 * This lives in `lib` on purpose. It used to sit next to the renderer, which
 * meant every module that needed to describe a QR code — the download bar, the
 * export helpers — imported the renderer itself. `qr-code-styling` reaches for
 * `document` the moment it is evaluated, so importing it during server rendering
 * or static prerendering is a crash waiting for the right runtime. Nothing here
 * touches the DOM or the library: it is a plain object builder.
 */
import type { QrStyle } from "@/lib/qr-style";
import { suggestErrorLevel } from "@/lib/qr-style";

const DOT_MAP: Record<string, string> = {
  square: "square",
  rounded: "rounded",
  dots: "dots",
  classy: "classy",
  "extra-rounded": "extra-rounded",
};
const CORNER_MAP: Record<string, string> = { square: "square", dot: "dot", "extra-rounded": "extra-rounded" };
// cornersDot accepts a different value set ("dots" rather than "dot").
const CORNER_DOT_MAP: Record<string, string> = { square: "square", dot: "dots", "extra-rounded": "extra-rounded" };

function baseOptions(data: string, style: QrStyle, size: number) {
  const fg = style.gradient ? style.gradFrom : style.fg;
  return {
    width: size,
    height: size,
    type: "svg" as const,
    data,
    margin: style.margin,
    qrOptions: { errorCorrectionLevel: suggestErrorLevel(style) as "L" | "M" | "Q" | "H" },
    backgroundOptions: { color: style.bg },
    dotsOptions: {
      color: fg,
      type: (DOT_MAP[style.dotStyle] || "square") as never,
      gradient: style.gradient
        ? {
            type: "linear" as const,
            rotation: Math.PI / 4,
            colorStops: [
              { offset: 0, color: style.gradFrom },
              { offset: 1, color: style.gradTo },
            ],
          }
        : undefined,
    },
    cornersSquareOptions: { color: style.eyeColor, type: (CORNER_MAP[style.cornerStyle] || "square") as never },
    // Fall back to the frame colour for styles saved before eyeBallColor existed.
    cornersDotOptions: { color: style.eyeBallColor || style.eyeColor, type: (CORNER_DOT_MAP[style.cornerStyle] || "square") as never },
  };
}

/**
 * Builder for the library options.
 *
 * `imageOptions` is added **only** when there is a logo. Passing the key with an
 * `undefined` value looks equivalent but is not: qr-code-styling merges options
 * with `Object.assign({}, defaults, options)`, so an explicit `undefined` wipes
 * its default and the library then reads `imageOptions.hideBackgroundDots` from
 * undefined and throws. That single key was the client-side crash on every page
 * with a QR preview.
 */
export function buildOptions(data: string, style: QrStyle, size: number) {
  const options = baseOptions(data, style, size);
  if (style.logo) {
    return {
      ...options,
      imageOptions: {
        image: style.logo,
        margin: style.logoBg ? 6 : 0,
        imageWidth: size * style.logoSize,
        imageHeight: size * style.logoSize,
        hideBackgroundDots: style.logoBg,
      },
    };
  }
  return options;
}
