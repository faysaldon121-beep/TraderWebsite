"use client";
import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import type { QrStyle } from "@/lib/qr-style";
import { suggestErrorLevel } from "@/lib/qr-style";

const DOT_MAP: Record<string, string> = {
  square: "square", rounded: "rounded", dots: "dots", classy: "classy", "extra-rounded": "extra-rounded",
};
const CORNER_MAP: Record<string, string> = { square: "square", dot: "dot", "extra-rounded": "extra-rounded" };
// cornersDot accepts a different value set ("dots" rather than "dot").
const CORNER_DOT_MAP: Record<string, string> = { square: "square", dot: "dots", "extra-rounded": "extra-rounded" };

export function buildOptions(data: string, style: QrStyle, size: number) {
  const fg = style.gradient ? style.gradFrom : style.fg;
  return {
    width: size, height: size,
    type: "svg" as const,
    data,
    margin: style.margin,
    qrOptions: { errorCorrectionLevel: suggestErrorLevel(style) as "L" | "M" | "Q" | "H" },
    backgroundOptions: { color: style.bg },
    dotsOptions: {
      color: fg,
      type: (DOT_MAP[style.dotStyle] || "square") as never,
      gradient: style.gradient
        ? { type: "linear" as const, rotation: Math.PI / 4, colorStops: [{ offset: 0, color: style.gradFrom }, { offset: 1, color: style.gradTo }] }
        : undefined,
    },
    cornersSquareOptions: { color: style.eyeColor, type: (CORNER_MAP[style.cornerStyle] || "square") as never },
    cornersDotOptions: { color: style.eyeColor, type: (CORNER_DOT_MAP[style.cornerStyle] || "square") as never },
    imageOptions: style.logo
      ? { image: style.logo, margin: style.logoBg ? 6 : 0, imageWidth: size * style.logoSize, imageHeight: size * style.logoSize, hideBackgroundDots: style.logoBg }
      : undefined,
  };
}

export default function QrPreview({ data, style, size = 320 }: { data: string; style: QrStyle; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(buildOptions(data, style, size));
      qrRef.current.append(ref.current);
    } else {
      qrRef.current.update(buildOptions(data, style, size));
    }
  }, [data, style, size]);

  const frameText = style.frame === "scan-me" ? "Scan me" : style.frame === "custom" ? style.frameText : null;

  return (
    <div className="flex flex-col items-center gap-3">
      {frameText && (
        <div
          className="rounded-full px-5 py-1.5 text-sm font-semibold text-white"
          style={{ background: style.frameColor }}
        >
          {frameText}
        </div>
      )}
      <div
        ref={ref}
        className="rounded-lg border border-zinc-200 bg-white p-3 transition-all dark:border-zinc-800"
        style={{ width: size + 24, height: size + 24, display: "flex", alignItems: "center", justifyContent: "center" }}
        aria-label="QR code preview"
        role="img"
      />
    </div>
  );
}
