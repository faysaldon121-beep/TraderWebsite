/**
 * Where a newsletter signup is stored.
 *
 * The site is static; the email form is the one thing on the landing page that
 * needs a server, so it gets its own tiny storage abstraction instead of dragging
 * the whole relational layer onto the edge:
 *
 *   - Node host                → SQLite (`src/lib/db.ts`), as before
 *   - Cloudflare Worker + D1   → the D1 binding, same table definition
 *   - neither                  → a plain "not configured on this host" answer
 *
 * Only two operations exist: add an address, and honour an unsubscribe token.
 * A host that can do those two things has a working newsletter signup; a host
 * that cannot says so instead of pretending.
 */
import { cuid, databaseStatus, subscribers as sqliteSubscribers } from "@/lib/db";
import { createToken, nowIso } from "@/lib/subscribers-tokens";

/** Minimal D1 surface — enough to run two statements without pulling in types. */
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}
interface D1Database {
  prepare(query: string): D1Statement;
}

export interface StoredSubscriber {
  id: string;
  email: string;
  token: string;
  status: "confirmed" | "unsubscribed";
}

export type SubscribeOutcome = {
  status: "created" | "already" | "resubscribed";
  subscriber: StoredSubscriber;
};

export interface SubscriberStore {
  kind: "d1" | "sqlite" | "unavailable";
  subscribe(input: { email: string; name?: string | null; source?: string | null }): Promise<SubscribeOutcome>;
  unsubscribeByToken(token: string): Promise<boolean>;
}

/** Same DDL used by the migration in `migrations/0001_subscribers.sql`. */
export const SUBSCRIBER_SCHEMA = `
CREATE TABLE IF NOT EXISTS Subscriber (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  token TEXT NOT NULL UNIQUE,
  source TEXT,
  created_at TEXT NOT NULL,
  unsubscribed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_subscriber_token ON Subscriber(token);
`;

let cachedBinding: D1Database | null | undefined;

/**
 * The D1 binding, when this Worker has one.
 *
 * Resolved dynamically and defensively: on a Node host the Cloudflare context
 * does not exist, and throwing there would take down a signup that SQLite could
 * have handled.
 */
async function d1Binding(): Promise<D1Database | null> {
  if (cachedBinding !== undefined) return cachedBinding;
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const binding = (env as unknown as { DB?: D1Database }).DB;
    cachedBinding = binding && typeof binding.prepare === "function" ? binding : null;
  } catch {
    cachedBinding = null;
  }
  return cachedBinding;
}

function d1Store(db: D1Database, prepared: boolean): SubscriberStore {
  let ready = prepared;
  /** One `CREATE TABLE IF NOT EXISTS` per isolate, so a forgetting operator gets data, not a 500. */
  const ensureSchema = async () => {
    if (ready) return;
    for (const statement of SUBSCRIBER_SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) {
      await db.prepare(statement).run();
    }
    ready = true;
  };

  const byEmail = async (email: string) => {
    const row = await db
      .prepare("SELECT id, email, token, status FROM Subscriber WHERE email = ?")
      .bind(email)
      .first<StoredSubscriber>();
    return row ?? undefined;
  };

  return {
    kind: "d1",
    async subscribe({ email, name, source }) {
      await ensureSchema();
      const normalised = email.trim().toLowerCase();
      const existing = await byEmail(normalised);
      if (existing) {
        if (existing.status === "confirmed") return { status: "already", subscriber: existing };
        await db
          .prepare("UPDATE Subscriber SET status = 'confirmed', unsubscribed_at = NULL WHERE id = ?")
          .bind(existing.id)
          .run();
        return { status: "resubscribed", subscriber: { ...existing, status: "confirmed" } };
      }
      const row: StoredSubscriber = {
        id: cuid(),
        email: normalised,
        token: createToken(),
        status: "confirmed",
      };
      await db
        .prepare("INSERT INTO Subscriber (id, email, name, status, token, source, created_at) VALUES (?,?,?,?,?,?,?)")
        .bind(row.id, row.email, name ?? null, row.status, row.token, source ?? null, nowIso())
        .run();
      return { status: "created", subscriber: row };
    },
    async unsubscribeByToken(token) {
      await ensureSchema();
      const row = await db.prepare("SELECT id, status FROM Subscriber WHERE token = ?").bind(token).first<{ id: string; status: string }>();
      if (!row) return false;
      if (row.status !== "unsubscribed") {
        await db.prepare("UPDATE Subscriber SET status = 'unsubscribed', unsubscribed_at = ? WHERE id = ?").bind(nowIso(), row.id).run();
      }
      return true;
    },
  };
}

const sqliteStore: SubscriberStore = {
  kind: "sqlite",
  async subscribe(input) {
    const result = sqliteSubscribers.subscribe(input);
    return { status: result.status, subscriber: result.subscriber };
  },
  async unsubscribeByToken(token) {
    return Boolean(sqliteSubscribers.unsubscribeByToken(token));
  },
};

const unavailableStore: SubscriberStore = {
  kind: "unavailable",
  async subscribe() {
    throw new Error("No subscriber storage is configured on this host");
  },
  async unsubscribeByToken() {
    throw new Error("No subscriber storage is configured on this host");
  },
};

/**
 * Pick a store for this request: D1 if the Worker has the binding, SQLite if the
 * host can open a database, otherwise an honest "unavailable".
 */
export async function subscriberStore(): Promise<SubscriberStore> {
  const db = await d1Binding();
  if (db) return d1Store(db, false);
  if (databaseStatus().ok) return sqliteStore;
  return unavailableStore;
}
