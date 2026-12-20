import { z } from "zod";

// Sliding-window rate limiter (in-memory, per instance)
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max = 60, windowMs = 60_000): boolean {
  if (process.env.DISABLE_RATE_LIMIT === "1") return true; // test-only escape hatch
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) return false;
  arr.push(now);
  hits.set(key, arr);
  return true;
}
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
export function csrfCheck(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // same-origin GET / non-browser
  try {
    const u = new URL(origin);
    const host = req.headers.get("host");
    return u.host === host;
  } catch { return false; }
}
export const qrSaveSchema = z.object({
  name: z.string().min(1).max(100).default("Untitled QR"),
  type: z.string().max(20),
  data: z.record(z.string()).default({}),
  style: z.record(z.unknown()).default({}),
  isDynamic: z.boolean().default(false),
  destinationUrl: z.string().url().optional(),
  expiresAt: z.string().datetime().optional(),
  password: z.string().max(64).optional(),
  folderId: z.string().optional(),
});
export function safeDestination(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch { return false; }
}
