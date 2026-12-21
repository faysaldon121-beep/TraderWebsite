/**
 * SQLite data layer (better-sqlite3).
 *
 * Why not Prisma at runtime here: Prisma's schema/query engines are downloaded
 * from binaries.prisma.sh, which is unreachable in this build sandbox. The
 * canonical relational model lives in `prisma/schema.prisma` (Postgres-ready);
 * this module implements the exact same tables with plain SQL so the app runs
 * anywhere with zero external services. Swapping to Prisma later only means
 * re-implementing these functions in `src/lib/db.ts`.
 */
import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

export type Plan = "free" | "pro";

export interface UserRow {
  id: string; name: string | null; email: string | null; image: string | null;
  password_hash: string | null; plan: Plan; stripe_customer_id: string | null;
  created_at: string;
}
export interface QrRow {
  id: string; user_id: string | null; name: string; type: string; data: string; style: string;
  is_dynamic: number; short_code: string | null; destination_url: string | null;
  is_active: number; expires_at: string | null; password_hash: string | null;
  folder_id: string | null; created_at: string; updated_at: string;
}
export interface ScanRow {
  id: string; qr_id: string; timestamp: string; country: string | null; city: string | null;
  device: string | null; os: string | null; browser: string | null; ip_hash: string | null;
}
export interface PresetRow { id: string; user_id: string; name: string; style: string; created_at: string }
export interface FolderRow { id: string; user_id: string; name: string }
export type SubscriberStatus = "confirmed" | "unsubscribed";
export interface SubscriberRow {
  id: string; email: string; name: string | null; status: SubscriberStatus;
  token: string; source: string | null; created_at: string; unsubscribed_at: string | null;
}
export interface NewsletterRow {
  id: string; subject: string; body: string; sent_at: string | null;
  recipient_count: number; outbox_path: string | null; created_at: string;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS User (
  id TEXT PRIMARY KEY, name TEXT, email TEXT UNIQUE, image TEXT,
  password_hash TEXT, plan TEXT NOT NULL DEFAULT 'free', stripe_customer_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS QrCode (
  id TEXT PRIMARY KEY, user_id TEXT REFERENCES User(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Untitled QR', type TEXT NOT NULL DEFAULT 'url',
  data TEXT NOT NULL DEFAULT '{}', style TEXT NOT NULL DEFAULT '{}',
  is_dynamic INTEGER NOT NULL DEFAULT 0, short_code TEXT UNIQUE, destination_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1, expires_at TEXT, password_hash TEXT,
  folder_id TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_qr_user ON QrCode(user_id);
CREATE TABLE IF NOT EXISTS ScanEvent (
  id TEXT PRIMARY KEY, qr_id TEXT NOT NULL REFERENCES QrCode(id) ON DELETE CASCADE,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')), country TEXT, city TEXT,
  device TEXT, os TEXT, browser TEXT, ip_hash TEXT
);
CREATE INDEX IF NOT EXISTS idx_scan_qr ON ScanEvent(qr_id);
CREATE TABLE IF NOT EXISTS Preset (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
  name TEXT NOT NULL, style TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS Folder (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE, name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS Subscription (
  id TEXT PRIMARY KEY, user_id TEXT UNIQUE NOT NULL, stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'inactive', current_period_end TEXT
);
CREATE TABLE IF NOT EXISTS Subscriber (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed', token TEXT UNIQUE NOT NULL,
  source TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), unsubscribed_at TEXT
);
CREATE TABLE IF NOT EXISTS Newsletter (
  id TEXT PRIMARY KEY, subject TEXT NOT NULL, body TEXT NOT NULL,
  sent_at TEXT, recipient_count INTEGER NOT NULL DEFAULT 0, outbox_path TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS Report (
  id TEXT PRIMARY KEY, user_id TEXT, qr_id TEXT, url TEXT, reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

function dbPath(): string {
  const url = process.env.DATABASE_URL;
  if (url?.startsWith("file:")) {
    const p = url.slice(5);
    return path.isAbsolute(p) ? p : path.join(process.cwd(), p);
  }
  return path.join(process.cwd(), "data", "easyqr.db");
}

/**
 * Raised when a code path needs SQLite but the current runtime cannot provide
 * it — an edge runtime (no filesystem, no native addons), a Node host with no
 * writable disk, or a deliberate `EASYQR_DB=off` deployment. Callers can catch
 * this type and degrade honestly instead of returning a 500.
 */
export class DatabaseUnavailableError extends Error {
  constructor(readonly reason: string) {
    super(`Database unavailable: ${reason}`);
    this.name = "DatabaseUnavailableError";
  }
}

const globalForDb = globalThis as unknown as { __easyqrDb?: Database.Database };

/**
 * Opens the database once per process.
 *
 * Deliberately lazy. Connecting at import time meant that *importing* this
 * module threw on runtimes without a filesystem, which turned every page that
 * merely read a session into a 500. Now the throw happens at first query, where
 * it can be caught and explained.
 */
function connect(): Database.Database {
  if (globalForDb.__easyqrDb) return globalForDb.__easyqrDb;
  if (process.env.EASYQR_DB === "off") {
    throw new DatabaseUnavailableError("EASYQR_DB=off");
  }
  try {
    const file = dbPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const handle = new Database(file);
    handle.pragma("journal_mode = WAL");
    handle.pragma("foreign_keys = ON");
    handle.exec(SCHEMA);
    globalForDb.__easyqrDb = handle;
    return handle;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new DatabaseUnavailableError(detail.slice(0, 300));
  }
}

/**
 * The database handle, resolved on first use.
 *
 * A proxy rather than a plain export so that `import { db }` is always safe:
 * reading any property (i.e. running any query) is what requires SQLite. Every
 * statement in this module therefore throws `DatabaseUnavailableError` on a
 * runtime without one, instead of the module failing to load.
 */
export const db: Database.Database = new Proxy({} as Database.Database, {
  get(_target, property) {
    const handle = connect();
    const value = Reflect.get(handle, property, handle) as unknown;
    return typeof value === "function" ? value.bind(handle) : value;
  },
  has(_target, property) {
    return Reflect.has(connect(), property);
  },
});

/** True when a query can actually run here. Used by health checks and pages. */
export function databaseStatus(): { ok: boolean; detail: string } {
  try {
    const row = db.prepare("SELECT 1 AS ok").get() as { ok: number } | undefined;
    return row?.ok === 1 ? { ok: true, detail: "sqlite reachable" } : { ok: false, detail: "sqlite did not answer" };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { ok: false, detail: detail.slice(0, 300) };
  }
}

/** Narrowing helper for `catch` blocks. */
export function isDatabaseUnavailable(error: unknown): error is DatabaseUnavailableError {
  return error instanceof DatabaseUnavailableError;
}
export const cuid = () => "c" + crypto.randomBytes(12).toString("base64url");
export const nowIso = () => new Date().toISOString();

/* ------------------------------- users ------------------------------- */
export const users = {
  byEmail(email: string): UserRow | undefined {
    return db.prepare("SELECT * FROM User WHERE email = ?").get(email.toLowerCase()) as UserRow | undefined;
  },
  byId(id: string): UserRow | undefined {
    return db.prepare("SELECT * FROM User WHERE id = ?").get(id) as UserRow | undefined;
  },
  create(input: { name?: string | null; email: string; passwordHash?: string | null; image?: string | null; plan?: Plan }): UserRow {
    const id = cuid();
    db.prepare("INSERT INTO User (id, name, email, image, password_hash, plan, created_at) VALUES (?,?,?,?,?,?,?)")
      .run(id, input.name ?? null, input.email.toLowerCase(), input.image ?? null, input.passwordHash ?? null, input.plan ?? "free", nowIso());
    return this.byId(id)!;
  },
  /** Used by OAuth sign-in to keep a local profile row. */
  upsertOAuth(input: { email: string; name?: string | null; image?: string | null }): UserRow {
    const existing = this.byEmail(input.email);
    if (existing) return existing;
    return this.create(input);
  },
  setPlan(id: string, plan: Plan, stripeCustomerId?: string | null) {
    db.prepare("UPDATE User SET plan = ?, stripe_customer_id = COALESCE(?, stripe_customer_id) WHERE id = ?")
      .run(plan, stripeCustomerId ?? null, id);
  },
  countQr(userId: string, dynamicOnly = false): number {
    const row = db.prepare(`SELECT COUNT(*) AS n FROM QrCode WHERE user_id = ? ${dynamicOnly ? "AND is_dynamic = 1" : ""}`).get(userId) as { n: number };
    return row.n;
  },
};

/* ------------------------------- qr codes ------------------------------- */
export const qrCodes = {
  byId(id: string): QrRow | undefined {
    return db.prepare("SELECT * FROM QrCode WHERE id = ?").get(id) as QrRow | undefined;
  },
  byShortCode(code: string): QrRow | undefined {
    return db.prepare("SELECT * FROM QrCode WHERE short_code = ?").get(code) as QrRow | undefined;
  },
  listByUser(userId: string, folderId?: string | null): QrRow[] {
    if (folderId) return db.prepare("SELECT * FROM QrCode WHERE user_id = ? AND folder_id = ? ORDER BY updated_at DESC").all(userId, folderId) as QrRow[];
    return db.prepare("SELECT * FROM QrCode WHERE user_id = ? ORDER BY updated_at DESC").all(userId) as QrRow[];
  },
  create(input: Partial<QrRow> & { type: string }): QrRow {
    const id = input.id ?? cuid();
    db.prepare(
      `INSERT INTO QrCode (id, user_id, name, type, data, style, is_dynamic, short_code, destination_url, is_active, expires_at, password_hash, folder_id, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    ).run(
      id, input.user_id ?? null, input.name ?? "Untitled QR", input.type, input.data ?? "{}", input.style ?? "{}",
      input.is_dynamic ?? 0, input.short_code ?? null, input.destination_url ?? null, input.is_active ?? 1,
      input.expires_at ?? null, input.password_hash ?? null, input.folder_id ?? null, nowIso(), nowIso()
    );
    return this.byId(id)!;
  },
  update(id: string, patch: Partial<QrRow>): QrRow {
    const allowed = ["name", "type", "data", "style", "is_dynamic", "short_code", "destination_url", "is_active", "expires_at", "password_hash", "folder_id"] as const;
    const sets: string[] = [];
    const vals: unknown[] = [];
    for (const k of allowed) {
      if (patch[k] !== undefined) { sets.push(`${k} = ?`); vals.push(patch[k]); }
    }
    if (sets.length) {
      sets.push("updated_at = ?"); vals.push(nowIso());
      db.prepare(`UPDATE QrCode SET ${sets.join(", ")} WHERE id = ?`).run(...vals, id);
    }
    return this.byId(id)!;
  },
  delete(id: string) { db.prepare("DELETE FROM QrCode WHERE id = ?").run(id); },
  shortCodeExists(code: string): boolean {
    return !!db.prepare("SELECT 1 FROM QrCode WHERE short_code = ?").get(code);
  },
};

/* ------------------------------- scans ------------------------------- */
export interface ScanStats {
  total: number; unique: number; byDay: { date: string; count: number }[];
  countries: { name: string; count: number }[]; cities: { name: string; count: number }[];
  devices: { name: string; count: number }[]; os: { name: string; count: number }[];
  browsers: { name: string; count: number }[];
}
export const scans = {
  record(row: Omit<ScanRow, "id" | "timestamp">) {
    db.prepare("INSERT INTO ScanEvent (id, qr_id, timestamp, country, city, device, os, browser, ip_hash) VALUES (?,?,?,?,?,?,?,?,?)")
      .run(cuid(), row.qr_id, nowIso(), row.country, row.city, row.device, row.os, row.browser, row.ip_hash);
  },
  stats(qrId: string, days = 30): ScanStats {
    const total = (db.prepare("SELECT COUNT(*) n FROM ScanEvent WHERE qr_id = ?").get(qrId) as { n: number }).n;
    const unique = (db.prepare("SELECT COUNT(DISTINCT ip_hash) n FROM ScanEvent WHERE qr_id = ? AND ip_hash IS NOT NULL").get(qrId) as { n: number }).n;
    const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
    const byDay = db.prepare(
      `SELECT substr(timestamp, 1, 10) AS date, COUNT(*) AS count FROM ScanEvent
       WHERE qr_id = ? AND substr(timestamp,1,10) >= ? GROUP BY date ORDER BY date`
    ).all(qrId, since) as { date: string; count: number }[];
    const group = (col: string) =>
      db.prepare(`SELECT COALESCE(${col}, 'Unknown') AS name, COUNT(*) AS count FROM ScanEvent WHERE qr_id = ? GROUP BY name ORDER BY count DESC LIMIT 8`).all(qrId) as { name: string; count: number }[];
    return { total, unique, byDay, countries: group("country"), cities: group("city"), devices: group("device"), os: group("os"), browsers: group("browser") };
  },
  totalForUser(userId: string): number {
    const r = db.prepare("SELECT COUNT(*) n FROM ScanEvent s JOIN QrCode q ON q.id = s.qr_id WHERE q.user_id = ?").get(userId) as { n: number };
    return r.n;
  },
};

/* ------------------------------- presets & folders ------------------------------- */
export const presets = {
  list(userId: string): PresetRow[] { return db.prepare("SELECT * FROM Preset WHERE user_id = ? ORDER BY created_at DESC").all(userId) as PresetRow[]; },
  create(userId: string, name: string, style: string): PresetRow {
    const id = cuid();
    db.prepare("INSERT INTO Preset (id, user_id, name, style, created_at) VALUES (?,?,?,?,?)").run(id, userId, name, style, nowIso());
    return db.prepare("SELECT * FROM Preset WHERE id = ?").get(id) as PresetRow;
  },
  delete(userId: string, id: string) { db.prepare("DELETE FROM Preset WHERE id = ? AND user_id = ?").run(id, userId); },
};
export const folders = {
  list(userId: string): FolderRow[] { return db.prepare("SELECT * FROM Folder WHERE user_id = ? ORDER BY name").all(userId) as FolderRow[]; },
  create(userId: string, name: string): FolderRow {
    const id = cuid();
    db.prepare("INSERT INTO Folder (id, user_id, name) VALUES (?,?,?)").run(id, userId, name);
    return { id, user_id: userId, name };
  },
  delete(userId: string, id: string) { db.prepare("DELETE FROM Folder WHERE id = ? AND user_id = ?").run(id, userId); },
};

/* ------------------------------- reports & subscriptions ------------------------------- */
export const reports = {
  create(input: { url?: string; qrId?: string; reason: string; userId?: string | null }) {
    db.prepare("INSERT INTO Report (id, user_id, qr_id, url, reason, created_at) VALUES (?,?,?,?,?,?)")
      .run(cuid(), input.userId ?? null, input.qrId ?? null, input.url ?? null, input.reason.slice(0, 1000), nowIso());
  },
};
export const subscriptions = {
  upsert(userId: string, status: string, stripeSubscriptionId?: string | null, currentPeriodEnd?: string | null) {
    const existing = db.prepare("SELECT id FROM Subscription WHERE user_id = ?").get(userId) as { id: string } | undefined;
    if (existing) {
      db.prepare("UPDATE Subscription SET status = ?, stripe_subscription_id = COALESCE(?, stripe_subscription_id), current_period_end = COALESCE(?, current_period_end) WHERE user_id = ?")
        .run(status, stripeSubscriptionId ?? null, currentPeriodEnd ?? null, userId);
    } else {
      db.prepare("INSERT INTO Subscription (id, user_id, status, stripe_subscription_id, current_period_end) VALUES (?,?,?,?,?)")
        .run(cuid(), userId, status, stripeSubscriptionId ?? null, currentPeriodEnd ?? null);
    }
  },
};

/* ------------------------------- newsletter ------------------------------- */
export const subscribers = {
  byEmail(email: string): SubscriberRow | undefined {
    return db.prepare("SELECT * FROM Subscriber WHERE email = ?").get(email.trim().toLowerCase()) as SubscriberRow | undefined;
  },
  byToken(token: string): SubscriberRow | undefined {
    return db.prepare("SELECT * FROM Subscriber WHERE token = ?").get(token) as SubscriberRow | undefined;
  },
  /**
   * Single opt-in: an address is confirmed the moment it is stored.
   * Returns which of the three things happened so the UI can stay honest about it.
   */
  subscribe(input: { email: string; name?: string | null; source?: string | null }):
    { status: "created" | "already" | "resubscribed"; subscriber: SubscriberRow } {
    const email = input.email.trim().toLowerCase();
    const existing = this.byEmail(email);
    if (existing) {
      if (existing.status === "confirmed") return { status: "already", subscriber: existing };
      db.prepare("UPDATE Subscriber SET status = 'confirmed', unsubscribed_at = NULL WHERE id = ?").run(existing.id);
      return { status: "resubscribed", subscriber: this.byEmail(email)! };
    }
    const id = cuid();
    const token = crypto.randomBytes(18).toString("base64url");
    db.prepare("INSERT INTO Subscriber (id, email, name, status, token, source, created_at) VALUES (?,?,?,?,?,?,?)")
      .run(id, email, input.name ?? null, "confirmed", token, input.source ?? null, nowIso());
    return { status: "created", subscriber: this.byEmail(email)! };
  },
  /** Idempotent: unsubscribing twice is not an error. */
  unsubscribeByToken(token: string): SubscriberRow | undefined {
    const row = this.byToken(token);
    if (!row) return undefined;
    if (row.status !== "unsubscribed") {
      db.prepare("UPDATE Subscriber SET status = 'unsubscribed', unsubscribed_at = ? WHERE id = ?").run(nowIso(), row.id);
    }
    return this.byToken(token)!;
  },
  list(options: { status?: SubscriberStatus; limit?: number } = {}): SubscriberRow[] {
    const where = options.status ? "WHERE status = ?" : "";
    const params: unknown[] = options.status ? [options.status] : [];
    params.push(options.limit ?? 500);
    return db.prepare(`SELECT * FROM Subscriber ${where} ORDER BY created_at DESC LIMIT ?`).all(...params) as SubscriberRow[];
  },
  counts(): { total: number; confirmed: number; unsubscribed: number } {
    const row = db.prepare(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed,
              SUM(CASE WHEN status = 'unsubscribed' THEN 1 ELSE 0 END) AS unsubscribed
       FROM Subscriber`
    ).get() as { total: number; confirmed: number | null; unsubscribed: number | null };
    return { total: row.total, confirmed: row.confirmed ?? 0, unsubscribed: row.unsubscribed ?? 0 };
  },
};

export const newsletters = {
  create(input: { subject: string; body: string }): NewsletterRow {
    const id = cuid();
    db.prepare("INSERT INTO Newsletter (id, subject, body, created_at) VALUES (?,?,?,?)")
      .run(id, input.subject, input.body, nowIso());
    return this.byId(id)!;
  },
  byId(id: string): NewsletterRow | undefined {
    return db.prepare("SELECT * FROM Newsletter WHERE id = ?").get(id) as NewsletterRow | undefined;
  },
  list(limit = 20): NewsletterRow[] {
    return db.prepare("SELECT * FROM Newsletter ORDER BY created_at DESC LIMIT ?").all(limit) as NewsletterRow[];
  },
  markSent(id: string, input: { recipientCount: number; outboxPath: string }) {
    db.prepare("UPDATE Newsletter SET sent_at = ?, recipient_count = ?, outbox_path = ? WHERE id = ?")
      .run(nowIso(), input.recipientCount, input.outboxPath, id);
  },
};
