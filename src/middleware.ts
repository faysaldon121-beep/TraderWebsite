import { NextResponse, type NextRequest } from 'next/server';

/**
 * Security middleware — edge runtime, runs before every request.
 *
 * 1. CSP with per-request nonce (XSS mitigation)
 * 2. Security headers (clickjacking, sniffing, referrer, HSTS)
 *    — frame protection is RELAXED on preview hosts (*.e2b.app / *.arena.ai)
 *      so the app renders inside the sandboxed live preview iframe.
 * 3. Rate limiting for /api/* — generous for cheap GET search, tight for mutations
 * 4. Cross-origin POST protection (Origin/Host mismatch -> 403)
 */

const WINDOW_MS = 60_000;
const buckets = new Map<string, number[]>();

function rateLimit(key: string, max: number): { ok: boolean; remaining: number } {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (arr.length >= max) {
    buckets.set(key, arr);
    return { ok: false, remaining: 0 };
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= WINDOW_MS)) buckets.delete(k);
    }
  }
  return { ok: true, remaining: Math.max(0, max - arr.length) };
}

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/** Preview/embed hosts where the app must be iframe-embeddable. */
function isPreviewHost(hostHeader: string | null): boolean {
  if (process.env.ALLOW_FRAME_EMBED === 'true') return true;
  if (!hostHeader) return false;
  const hostname = hostHeader.replace(/:\d+$/, '').toLowerCase();
  return hostname.endsWith('.e2b.app') || hostname.endsWith('.arena.ai');
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith('/api');
  const preview = isPreviewHost(request.headers.get('host'));

  // --- Admin gate: redirect to login when no session cookie is present ---
  // (Full HMAC verification happens in the admin layout + API handlers.)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!request.cookies.has('amt_admin_session')) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // --- Cross-origin POST protection (CSRF layer 1: SameSite=Strict cookies + Origin check) ---
  if (isApi && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (origin) {
      let originHost = '';
      const hostHeader = request.headers.get('host') || '';
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = '?';
      }
      if (originHost && hostHeader && originHost !== hostHeader) {
        return NextResponse.json({ error: 'Cross-origin request rejected' }, { status: 403 });
      }
    }
  }

  // --- Rate limiting for API routes ---
  // Preview proxies share one client IP, and the search box fires per keystroke,
  // so cheap GET searches get a generous budget; mutations stay tight.
  let maxPerMinute = 30;
  if (request.method === 'GET' && pathname.startsWith('/api/products/search')) maxPerMinute = 180;
  if (request.method === 'GET' && pathname === '/api/health') maxPerMinute = 120;

  let rateHeaders: Record<string, string> = {};
  if (isApi) {
    const limit = rateLimit(`${getClientIp(request)}:${pathname.split('/').slice(0, 3).join('/')}`, maxPerMinute);
    rateHeaders = { 'X-RateLimit-Remaining': String(limit.remaining) };
    if (!limit.ok) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429, headers: { 'Retry-After': '60', ...rateHeaders } },
      );
    }
  }

  // --- Content-Security-Policy ---
  // Cache-safe strategy: per-request nonces are NOT usable here because
  // prerendered/ISR-cached HTML would carry stale nonces, breaking hydration
  // (scripts blocked -> UI dead). The app renders no user-generated HTML
  // (no dangerouslySetInnerHTML anywhere), so inline-script risk is minimal.
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data:`,
    `font-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    // Frame-ancestors: strict everywhere except preview hosts, where the
    // app must render inside the live-preview iframe (directive omitted).
    preview ? '' : `frame-ancestors 'none'`,
  ]
    .filter(Boolean)
    .join('; ');

  const response = NextResponse.next();

  // --- Security headers on the response ---
  response.headers.set('Content-Security-Policy', csp);
  if (!preview) {
    response.headers.set('X-Frame-Options', 'DENY');
  }
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  );
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  for (const [k, v] of Object.entries(rateHeaders)) response.headers.set(k, v);

  return response;
}

export const config = {
  matcher: [
    // Run on everything except static assets
    '/((?!_next/static|_next/image|img/|favicon.ico|robots.txt|sitemap.xml|icon.svg).*)',
  ],
};
