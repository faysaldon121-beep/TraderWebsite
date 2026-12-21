/**
 * File outbox — the newsletter's transport.
 *
 * There is no mail provider wired up, so every message is written as a real
 * `.eml` file you can open in any mail client, plus a JSON summary per send.
 * That keeps the feature honest: nothing claims to have been delivered.
 *
 * Point OUTBOX_DIR somewhere else (or a mounted volume) to inspect sends there.
 */
import fs from "node:fs/promises";
import path from "node:path";

export const outboxDir = () => process.env.OUTBOX_DIR || path.join(process.cwd(), "data", "outbox");

/** Filesystem-safe fragment for a filename. */
export function safeSlug(value: string, max = 40): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, max) || "email"
  );
}

/** Timestamp prefix that sorts chronologically: 2026-12-21-0930 */
export function stamp(date = new Date()): string {
  return date.toISOString().slice(0, 16).replace("T", "-").replace(":", "");
}

export async function writeEml(dir: string, filename: string, content: string): Promise<string> {
  await fs.mkdir(dir, { recursive: true });
  const target = path.join(dir, filename);
  await fs.writeFile(target, content, "utf8");
  return target;
}

export async function writeJson(dir: string, filename: string, data: unknown): Promise<string> {
  await fs.mkdir(dir, { recursive: true });
  const target = path.join(dir, filename);
  await fs.writeFile(target, JSON.stringify(data, null, 2) + "\n", "utf8");
  return target;
}

/** Emails in the outbox, newest first — surfaced in the dashboard so sends are visible. */
export async function listOutbox(limit = 20): Promise<{ file: string; bytes: number; modified: string }[]> {
  const dir = outboxDir();
  try {
    const names = await fs.readdir(dir);
    const files = await Promise.all(
      names
        .filter((n) => n.endsWith(".eml"))
        .map(async (file) => {
          const stat = await fs.stat(path.join(dir, file));
          return { file, bytes: stat.size, modified: stat.mtime.toISOString() };
        })
    );
    return files.sort((a, b) => b.modified.localeCompare(a.modified)).slice(0, limit);
  } catch {
    return [];
  }
}
