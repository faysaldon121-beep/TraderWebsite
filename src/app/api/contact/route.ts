import { randomBytes } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { contactSchema, getIp, isCrossOrigin, jsonError, jsonOk, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const MESSAGE_DIR = process.env.MESSAGE_DATA_DIR || path.join(process.cwd(), 'data', 'messages');

/**
 * POST /api/contact — save a customer message to data/messages/ (JSON per message).
 * Validated with Zod, size-capped, rate limited via middleware.
 */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');

  const parsed = await readJson(req, contactSchema);
  if (!parsed.ok) return parsed.response;

  const id = new Date().toISOString().slice(0, 10) + '-' + randomBytes(5).toString('hex');
  const record = {
    id,
    receivedAt: new Date().toISOString(),
    ip: getIp(req),
    ...parsed.data,
    email: parsed.data.email || undefined,
  };

  try {
    await mkdir(MESSAGE_DIR, { recursive: true });
    const file = path.join(MESSAGE_DIR, `${id.replace(/[^a-z0-9-]/gi, '')}.json`);
    const tmp = `${file}.tmp`;
    await writeFile(tmp, JSON.stringify(record, null, 1), 'utf8');
    await rename(tmp, file); // atomic
  } catch {
    return jsonError(500, 'Could not save your message — please WhatsApp us instead.');
  }

  return jsonOk({ id }, 201);
}
