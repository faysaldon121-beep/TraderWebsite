"use client";
import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import type { QrStyle } from "@/lib/qr-style";
import { buildOptions } from "@/lib/qr-options";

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
