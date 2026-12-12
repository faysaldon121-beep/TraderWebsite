import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { sessionFromRequest } from '@/lib/admin-auth';
import { clearOverride } from '@/lib/overrides';
import { isCrossOrigin, jsonError, jsonOk, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const schema = z.object({ id: z.string({ message: 'Product id is missing.' }).regex(/^P\d{3}$/, 'Unknown product — please refresh the list and try again.') });

/** POST /api/admin/products/reset — remove an admin override, restoring scraped values. */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  const session = sessionFromRequest(req);
  if (!session) return jsonError(401, 'Admin session required');

  const parsed = await readJson(req, schema);
  if (!parsed.ok) return parsed.response;

  const removed = clearOverride(parsed.data.id);
  if (removed) revalidatePath('/', 'layout');
  return jsonOk({ id: parsed.data.id, removed });
}
