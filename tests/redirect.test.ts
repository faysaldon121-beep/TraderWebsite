/** Integration tests for the dynamic redirect route (real SQLite, real handler). */
import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import bcrypt from "bcryptjs";

// Env must be set *before* the db module is imported, so the app modules are
// loaded dynamically inside before().
const DB_FILE = "data/test-redirect.db";
for (const f of [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`]) { try { fs.unlinkSync(f); } catch { /* fresh start */ } }
process.env.DATABASE_URL = `file:./${DB_FILE}`;
process.env.NEXTAUTH_SECRET = "test-secret-for-redirect-tests";

type DbModule = typeof import("../src/lib/db");
type RouteModule = typeof import("../src/app/r/[code]/route");
let db: DbModule["db"];
let qrCodes: DbModule["qrCodes"];
let scans: DbModule["scans"];
let users: DbModule["users"];
let GET: RouteModule["GET"];
let POST: RouteModule["POST"];
let userId: string;

before(async () => {
  ({ db, qrCodes, scans, users } = await import("../src/lib/db"));
  ({ GET, POST } = await import("../src/app/r/[code]/route"));
  userId = users.create({ email: `redirect-${Date.now()}@test.dev` }).id;
});
after(() => {
  db.close();
  for (const f of [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`]) {
    try { fs.unlinkSync(f); } catch { /* ignore */ }
  }
});

function makeCode(overrides: Partial<Parameters<typeof qrCodes.create>[0]> = {}) {
  const code = `t${Math.random().toString(36).slice(2, 8)}`;
  const row = qrCodes.create({
    user_id: userId, name: "Test", type: "url", is_dynamic: 1, short_code: code,
    destination_url: "https://example.com/target", ...overrides,
  });
  return { code, row };
}

const call = (code: string, headers: Record<string, string> = {}) =>
  GET(new Request(`http://localhost:3000/r/${code}`, { headers }), { params: Promise.resolve({ code }) });

describe("Dynamic redirects", () => {
  test("active code redirects 302 to its destination", async () => {
    const { code } = makeCode();
    const res = await call(code);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "https://example.com/target");
    assert.equal(res.headers.get("cache-control"), "no-store");
  });

  test("every scan is recorded with a hashed (not raw) IP", async () => {
    const { code, row } = makeCode();
    await call(code, { "x-forwarded-for": "203.0.113.9", "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1", "x-vercel-ip-country": "PK", "x-vercel-ip-city": "Islamabad" });
    const stats = scans.stats(row.id);
    assert.equal(stats.total, 1);
    assert.equal(stats.unique, 1);
    const stored = db.prepare("SELECT ip_hash, country, city, device, browser FROM ScanEvent WHERE qr_id = ?").get(row.id) as Record<string, string>;
    assert.ok(stored.ip_hash && stored.ip_hash.length === 32);
    assert.ok(!stored.ip_hash.includes("203.0.113.9"), "raw IP must never be stored");
    assert.equal(stored.country, "PK");
    assert.equal(stored.city, "Islamabad");
    assert.equal(stored.device, "Mobile");
    assert.equal(stored.browser, "Safari");
  });

  test("Do Not Track visitors are counted without profiling", async () => {
    const { code, row } = makeCode();
    await call(code, { dnt: "1", "x-forwarded-for": "203.0.113.10", "x-vercel-ip-country": "US" });
    const stats = scans.stats(row.id);
    assert.equal(stats.unique, 0, "no ip hash should be stored under DNT");
    const stored = db.prepare("SELECT country, ip_hash, device FROM ScanEvent WHERE qr_id = ?").get(row.id) as Record<string, string | null>;
    assert.equal(stored.country, null);
    assert.equal(stored.ip_hash, null);
    assert.equal(stored.device, null);
  });

  test("disabled code returns 410 and does not redirect", async () => {
    const { code } = makeCode({ is_active: 0 });
    const res = await call(code);
    assert.equal(res.status, 410);
    assert.equal(res.headers.get("location"), null);
  });

  test("expired code returns 410", async () => {
    const { code } = makeCode({ expires_at: new Date(Date.now() - 864e5).toISOString() });
    const res = await call(code);
    assert.equal(res.status, 410);
  });

  test("unknown short code returns 404", async () => {
    const res = await call("doesnotexist");
    assert.equal(res.status, 404);
  });

  test("password-protected code shows a gate, then unlocks with the right password", async () => {
    const hash = await bcrypt.hash("letmein", 10);
    const { code } = makeCode({ password_hash: hash });

    const locked = await call(code);
    assert.equal(locked.status, 401);
    const html = await locked.text();
    assert.match(html, /This link is protected/);
    assert.match(html, new RegExp(`action="/r/${code}"`));

    const wrong = await POST(new Request(`http://localhost:3000/r/${code}`, { method: "POST", body: form({ password: "nope" }) }), { params: Promise.resolve({ code }) });
    assert.equal(wrong.status, 401);

    const ok = await POST(new Request(`http://localhost:3000/r/${code}`, { method: "POST", body: form({ password: "letmein" }) }), { params: Promise.resolve({ code }) });
    assert.equal(ok.status, 302);
    const cookie = ok.cookies.get(`easyqr_pw_${code}`)?.value;
    assert.ok(cookie, "unlock cookie should be set");

    const unlocked = await call(code, { cookie: `easyqr_pw_${code}=${cookie}` });
    assert.equal(unlocked.status, 302);
    assert.equal(unlocked.headers.get("location"), "https://example.com/target");
  });
});

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}
