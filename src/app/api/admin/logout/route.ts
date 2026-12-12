import { NextResponse } from 'next/server';
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/admin-auth';
import { isCrossOrigin, jsonError } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  const proto = req.headers.get('x-forwarded-proto') ?? 'http';
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(proto === 'https'), maxAge: 0 });
  return res;
}
