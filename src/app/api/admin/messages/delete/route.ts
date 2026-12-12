import { z } from 'zod';
import { sessionFromRequest } from '@/lib/admin-auth';
import { deleteMessage } from '@/lib/messages';
import { isCrossOrigin, jsonError, jsonOk, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const schema = z.object({ id: z.string({ message: 'Message id is missing.' }).min(1, 'Message id is missing.').max(64, 'Message id is too long.') });

/** POST /api/admin/messages/delete — delete a contact message (admin session required). */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  const session = sessionFromRequest(req);
  if (!session) return jsonError(401, 'Admin session required');

  const parsed = await readJson(req, schema);
  if (!parsed.ok) return parsed.response;

  const deleted = await deleteMessage(parsed.data.id);
  if (!deleted) return jsonError(404, 'Message not found');
  return jsonOk({ id: parsed.data.id, deleted: true });
}
