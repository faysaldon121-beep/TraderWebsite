import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { sessionFromRequest } from '@/lib/admin-auth';
import { publicOrder, updateOrderStatus } from '@/lib/orders';
import { isCrossOrigin, jsonError, jsonOk, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const schema = z.object({
  number: z.string({ message: 'Order number is missing.' }).trim().regex(/^AMT-[A-Z0-9]{8}$/, 'Order numbers look like AMT-1A2B3C4D — please double-check it.'),
  status: z.enum(['pending', 'confirmed', 'delivered', 'cancelled'], { message: 'Status must be pending, confirmed, delivered or cancelled.' }),
});

/** POST /api/admin/orders/status — update order status (admin session required). */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  const session = sessionFromRequest(req);
  if (!session) return jsonError(401, 'Admin session required');

  const parsed = await readJson(req, schema);
  if (!parsed.ok) return parsed.response;

  const updated = await updateOrderStatus(parsed.data.number, parsed.data.status);
  if (!updated) return jsonError(404, 'Order not found');

  return jsonOk({ order: publicOrder(updated) });
}
