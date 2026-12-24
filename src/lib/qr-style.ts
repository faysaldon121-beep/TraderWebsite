// QR style model, presets, and contrast checking.
export interface QrStyle {
  fg: string; bg: string;
  gradient: boolean; gradFrom: string; gradTo: string;
  dotStyle: "square" | "rounded" | "dots" | "classy" | "extra-rounded";
  cornerStyle: "square" | "dot" | "extra-rounded";
  eyeColor: string;
  /** Colour of the finder-pattern centre dot, independent of its frame. */
  eyeBallColor: string;
  logo: string | null; // data URL
  logoSize: number; // 0.1 - 0.4
  logoBg: boolean;
  frame: string; // none | scan-me | custom
  frameText: string;
  frameColor: string;
  errorLevel: "L" | "M" | "Q" | "H";
  size: number; // px
  margin: number;
}

export const DEFAULT_STYLE: QrStyle = {
  fg: "#000000", bg: "#ffffff",
  gradient: false, gradFrom: "#000000", gradTo: "#000000",
  dotStyle: "square", cornerStyle: "square", eyeColor: "#000000", eyeBallColor: "#000000",
  logo: null, logoSize: 0.2, logoBg: true,
  frame: "none", frameText: "Scan me", frameColor: "#000000",
  errorLevel: "M", size: 600, margin: 16,
};

export const PRESETS: { name: string; style: Partial<QrStyle> }[] = [
  { name: "Minimal", style: { fg: "#111827", bg: "#ffffff", dotStyle: "square", cornerStyle: "square", eyeColor: "#111827", eyeBallColor: "#111827" } },
  { name: "Colorful", style: { fg: "#7c3aed", bg: "#ffffff", gradient: true, gradFrom: "#7c3aed", gradTo: "#0e7490", dotStyle: "rounded", cornerStyle: "dot", eyeColor: "#7c3aed", eyeBallColor: "#7c3aed" } },
  { name: "Dark", style: { fg: "#ffffff", bg: "#111827", dotStyle: "rounded", cornerStyle: "extra-rounded", eyeColor: "#ffffff", eyeBallColor: "#ffffff" } },
  { name: "Business", style: { fg: "#1e3a5f", bg: "#ffffff", dotStyle: "classy", cornerStyle: "square", eyeColor: "#1e3a5f", eyeBallColor: "#1e3a5f", errorLevel: "H" } },
  // All presets below keep a dark foreground on a light background, so they
  // pass the contrast check instead of merely looking good in the panel.
  { name: "Sunset", style: { fg: "#991b1b", bg: "#fff7ed", gradient: true, gradFrom: "#b91c1c", gradTo: "#ea580c", dotStyle: "rounded", cornerStyle: "extra-rounded", eyeColor: "#7f1d1d", eyeBallColor: "#b91c1c" } },
  { name: "Ocean", style: { fg: "#075985", bg: "#f0f9ff", gradient: true, gradFrom: "#0369a1", gradTo: "#0d9488", dotStyle: "dots", cornerStyle: "dot", eyeColor: "#075985", eyeBallColor: "#0369a1" } },
  { name: "Forest", style: { fg: "#14532d", bg: "#f0fdf4", dotStyle: "classy", cornerStyle: "square", eyeColor: "#14532d", eyeBallColor: "#14532d" } },
  { name: "Plum", style: { fg: "#581c87", bg: "#faf5ff", dotStyle: "extra-rounded", cornerStyle: "dot", eyeColor: "#581c87", eyeBallColor: "#581c87" } },
];

function lum(hex: string): number {
  const h = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrastRatio(a: string, b: string): number {
  const l1 = lum(a), l2 = lum(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** Returns warnings about scannability. Empty = good. */
export function contrastWarnings(s: QrStyle): string[] {
  const w: string[] = [];
  // A gradient is only as scannable as its *weakest* stop — check every colour
  // that can appear in the modules, not just the first one.
  const stops = [...(s.gradient ? [s.gradFrom, s.gradTo] : [s.fg]), s.eyeColor, s.eyeBallColor];
  const ratios = stops.map((c) => ({ color: c, ratio: contrastRatio(c, s.bg) }));
  const worst = ratios.reduce((a, b) => (b.ratio < a.ratio ? b : a));
  const ratio = worst.ratio;
  const where = ` (worst stop ${worst.color})`;
  if (ratio < 3) w.push(`Low contrast (${ratio.toFixed(1)}:1)${where} — this QR may be hard to scan. Aim for 4.5:1+.`);
  else if (ratio < 4.5) w.push(`Moderate contrast (${ratio.toFixed(1)}:1)${where} — may struggle in low light.`);
  if (lum(s.fg) > lum(s.bg)) w.push("Inverted colors (light modules on dark background) — some scanners fail. Consider dark-on-light.");
  if (s.logo && s.errorLevel !== "H" && s.errorLevel !== "Q")
    w.push("A logo is added — error correction H is recommended for reliable scanning.");
  return w;
}

export function suggestErrorLevel(s: QrStyle): "L" | "M" | "Q" | "H" {
  if (s.logo) return "H";
  return s.errorLevel;
}
