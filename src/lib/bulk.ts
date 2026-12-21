import type { Plan } from "./plan";
import { LIMITS } from "./plan";

export interface BulkRow { name?: string; data: string }

/** Hard caps enforced in the UI. */
export function bulkLimit(plan: Plan): number {
  return LIMITS[plan].bulk;
}

/**
 * Column aliases, in the order a customer is likely to type them.
 * `label`/`link` is what our template uses; the rest are accepted so existing
 * spreadsheets keep working after the rename from the old `name`/`data`.
 */
const LINK_HEADERS = ["link", "url", "data", "content", "text", "destination", "website"];
const LABEL_HEADERS = ["label", "name", "title", "description", "label/title"];

/** Preferred header names — used by the on-page template and by hints. */
export const CSV_TEMPLATE = `label,link
Summer menu,https://example.com/menu
Wi-Fi guest,WIFI:T:WPA;S:Guest;P:welcome123;;
Support desk,https://example.com/help`;

export const CSV_HINT = "Columns: label (the name), link (the content).";

/** Parse a spreadsheet with a `link` column and an optional `label` column. Handles quotes. */
export function parseBulkCsv(text: string): { rows: BulkRow[]; errors: string[] } {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim().length);
  const errors: string[] = [];
  if (lines.length === 0) return { rows: [], errors: ["That file is empty — add a header row and one row per code."] };

  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };

  const header = parseLine(lines[0]).map((h) => h.toLowerCase().trim());
  const linkIdx = header.findIndex((h) => LINK_HEADERS.includes(h));
  const labelIdx = header.findIndex((h) => LABEL_HEADERS.includes(h));
  const hasHeader = linkIdx !== -1;
  const start = hasHeader ? 1 : 0;
  const rows: BulkRow[] = [];

  for (let i = start; i < lines.length; i++) {
    const cols = parseLine(lines[i]);
    const data = (hasHeader ? cols[linkIdx] : cols[0]) || "";
    const name = hasHeader && labelIdx !== -1 ? cols[labelIdx] : hasHeader ? `QR ${i}` : cols[1] || `QR ${i}`;
    if (!data) { errors.push(`Row ${i + 1}: no link in this row — skipped.`); continue; }
    if (data.length > 2000) { errors.push(`Row ${i + 1}: content is longer than 2,000 characters — skipped.`); continue; }
    rows.push({ name: name || `QR ${i}`, data });
  }
  if (!hasHeader) errors.push("No header row found — assuming the first column is the link and the second is the label.");
  return { rows, errors };
}

export function safeFilename(name: string): string {
  return (name || "qr")
    .replace(/[^a-z0-9._-]+/gi, "-")
    .replace(/\.{2,}/g, "-")       // no ".." traversal segments
    .replace(/^\.+|\.+$/g, "")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "qr";
}
