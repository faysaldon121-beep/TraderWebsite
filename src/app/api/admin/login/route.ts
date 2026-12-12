import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
  verifyCredentials,
} from '@/lib/admin-auth';
import { getIp, isCrossOrigin, jsonError, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const schema = z.object({
  username: z.string({ message: 'Please enter the username.' }).trim().min(1, 'Please enter the username.').max(60, 'Username is too long.'),
  password: z.string({ message: 'Please enter the password.' }).min(1, 'Please enter the password.').max(200, 'Password is too long.'),
});

/** Login rate limit: 8 attempts per 5 minutes per IP (independent of the global API limit). */
const WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, number[]>();

function recordAttempt(ip: string): boolean {
  const now = Date.now();
  const arr = (attempts.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  arr.push(now);
  attempts.set(ip, arr);
  return arr.length > MAX_ATTEMPTS;
}

export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');

  const ip = getIp(req);
  const limited = (attempts.get(ip) ?? []).filter((t) => Date.now() - t < WINDOW_MS).length >= MAX_ATTEMPTS;
  if (limited) return jsonError(429, 'Too many login attempts — try again in a few minutes.');

  const parsed = await readJson(req, schema);
  if (!parsed.ok) return parsed.response;

  if (!verifyCredentials(parsed.data.username, parsed.data.password)) {
    recordAttempt(ip);
    return jsonError(401, 'Invalid username or password');
  }

  const proto = req.headers.get('x-forwarded-proto') ?? 'http';
  const hostHeader = req.headers.get('host') ?? '';
  const hostname = hostHeader.replace(/:\d+$/, '').toLowerCase();
  const preview = hostname.endsWith('.e2b.app') || hostname.endsWith('.arena.ai') || process.env.ALLOW_FRAME_EMBED === 'true';
  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    SESSION_COOKIE,
    createSessionToken(parsed.data.username),
    sessionCookieOptions(proto === 'https', preview ? 'none' : 'strict'),
  );
  return res;
}
