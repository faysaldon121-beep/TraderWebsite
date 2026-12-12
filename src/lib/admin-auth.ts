import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * Built-in admin authentication — zero external dependencies.
 * - Credentials from env (ADMIN_USERNAME / ADMIN_PASSWORD_HASH, scrypt format)
 * - Session = HMAC-SHA256 signed token in an HttpOnly, SameSite=Strict cookie
 * - Verified server-side in the admin layout AND in every admin API route
 */

export const SESSION_COOKIE = 'amt_admin_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface SessionPayload {
  u: string;
  exp: number;
}

function sessionSecret(): string {
  const s = process.env.ORDER_SECRET;
  if (!s || s.length < 24) {
    throw new Error('ORDER_SECRET is missing or too short — set it in .env.local');
  }
  return s;
}

function b64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

export function createSessionToken(username: string): string {
  const payload: SessionPayload = { u: username, exp: Date.now() + SESSION_TTL_MS };
  const body = b64url(Buffer.from(JSON.stringify(payload), 'utf8'));
  const sig = b64url(createHmac('sha256', sessionSecret()).update(body).digest());
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = createHmac('sha256', sessionSecret()).update(body).digest();
  const given = fromB64url(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(fromB64url(body).toString('utf8')) as SessionPayload;
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    if (typeof payload.u !== 'string' || !payload.u) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Read the session inside server components / layouts. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** Read the session inside route handlers (from the raw Request). */
export function sessionFromRequest(req: Request): SessionPayload | null {
  const header = req.headers.get('cookie') || '';
  const match = header.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  return verifySessionToken(match ? decodeURIComponent(match[1]) : null);
}

export function sessionCookieOptions(secure: boolean, sameSite: 'strict' | 'none' = 'strict') {
  // SameSite=None (Secure required) is only used on https preview hosts,
  // where the app runs inside a cross-site iframe and Strict cookies are
  // dropped by third-party cookie blocking. Production stays Strict.
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite,
    secure: sameSite === 'none' ? true : secure,
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  };
}

/** scrypt password verification — ADMIN_PASSWORD_HASH format: scrypt:<saltB64>:<hashB64> */
export function verifyCredentials(username: string, password: string): boolean {
  const envUser = process.env.ADMIN_USERNAME || 'admin';
  const hash = process.env.ADMIN_PASSWORD_HASH || '';
  if (typeof username !== 'string' || username !== envUser) return false;
  const parts = hash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt' || !parts[1] || !parts[2]) return false;
  try {
    const salt = Buffer.from(parts[1], 'base64');
    const expected = Buffer.from(parts[2], 'base64');
    const actual = scryptSync(password, salt, expected.length);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/** Hash a plaintext password into the env format (used by scripts/setup_admin.js). */
export function hashPassword(password: string): string {
  const { randomBytes } = require('node:crypto') as typeof import('node:crypto');
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString('base64')}:${derived.toString('base64')}`;
}
