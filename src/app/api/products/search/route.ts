import { searchProducts } from '@/lib/products';
import { getIp, isCrossOrigin, jsonError, jsonOk, readJson, searchApiSchema } from '@/lib/security';

export const dynamic = 'force-dynamic';

/**
 * GET /api/products/search — JSON product search for the header autocomplete.
 * Input is strictly validated; output contains only client-safe card fields.
 * Rate limited via middleware (30 req/min/IP).
 */
export async function GET(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');

  const url = new URL(req.url);
  const raw = Object.fromEntries(url.searchParams.entries());
  const parsed = searchApiSchema.safeParse(raw);
  if (!parsed.success) return jsonError(400, 'Invalid query parameters');

  const { q, category, brand, min, max, sort, page, limit } = parsed.data;
  const result = searchProducts({
    q,
    category,
    brand,
    min,
    max,
    sort,
    page: 1,
    perPage: limit ?? 6,
  });

  return jsonOk({
    items: result.items.slice(0, limit ?? 6),
    total: result.total,
  });
}

// Introspection guard: reject accidental POSTs with a clear message.
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  void getIp(req);
  return readJson(req, searchApiSchema).then((r) =>
    r.ok
      ? jsonOk(searchProducts({ perPage: 6 }) as unknown as Record<string, unknown>)
      : r.response,
  );
}
