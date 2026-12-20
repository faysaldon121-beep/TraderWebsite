/**
 * Bulk ZIP builder — runs in the browser (and in Node for tests).
 *
 * Uses `qrcode` (pure JS, SVG output — no canvas, no network) plus JSZip, so
 * generating 1000 codes never touches a server. Nothing is uploaded.
 */
import QRCode from "qrcode";
import JSZip from "jszip";
import { safeFilename, type BulkRow } from "./bulk";

export interface BulkZipOptions {
  fg?: string;
  bg?: string;
  /** Called after each code is rendered, for progress UI. */
  onProgress?: (done: number, total: number) => void;
}

/** Builds a ZIP of SVG QR codes plus a `manifest.csv`. Returns ZIP bytes. */
export async function buildBulkZip(rows: BulkRow[], opts: BulkZipOptions = {}): Promise<Uint8Array> {
  const { fg = "#000000", bg = "#ffffff", onProgress } = opts;
  const zip = new JSZip();
  const manifest: { name: string; data: string; file: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const svg = await QRCode.toString(row.data, {
      type: "svg",
      errorCorrectionLevel: "M",
      margin: 2,
      color: { dark: fg, light: bg },
    });
    const file = `${String(i + 1).padStart(3, "0")}-${safeFilename(row.name || row.data)}.svg`;
    zip.file(file, svg);
    manifest.push({ name: row.name || `QR ${i + 1}`, data: row.data, file });
    onProgress?.(i + 1, rows.length);
    // Yield to the event loop so progress paints and the tab stays responsive.
    if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
  }

  const csv = (v: string) => `"${v.replace(/"/g, '""')}"`;
  zip.file("manifest.csv", "name,data,file\n" + manifest.map((m) => `${csv(m.name)},${csv(m.data)},${csv(m.file)}`).join("\n"));

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
