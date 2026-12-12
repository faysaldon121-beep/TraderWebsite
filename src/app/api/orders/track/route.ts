import { publicOrder, trackOrder } from '@/lib/orders';
import { isCrossOrigin, jsonError, jsonOk, readJson, trackOrderSchema } from '@/lib/security';

export const dynamic = 'force-dynamic';

/**
 * POST /api/orders/track — look up an order by number + matching phone.
 * Returns a masked projection only (no full address, no raw phone).
 */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');

  const parsed = await readJson(req, trackOrderSchema);
  if (!parsed.ok) return parsed.response;

  const record = await trackOrder(parsed.data.number, parsed.data.phone);
  if (!record) return jsonError(404, 'Order not found — check the number and phone used at checkout.');

  return jsonOk({ order: publicOrder(record) });
}
