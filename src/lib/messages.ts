import { readFile, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';

/** Contact-form message storage (data/messages/*.json) — server-only helpers. */

const DIR = process.env.MESSAGE_DATA_DIR || path.join(process.cwd(), 'data', 'messages');

export interface MessageRecord {
  id: string;
  receivedAt: string;
  ip?: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
}

export async function listMessages(): Promise<MessageRecord[]> {
  let names: string[] = [];
  try {
    names = await readdir(DIR);
  } catch {
    return [];
  }
  const out: MessageRecord[] = [];
  for (const name of names.filter((n) => n.endsWith('.json')).slice(0, 500)) {
    try {
      const raw = await readFile(path.join(DIR, name), 'utf8');
      const rec = JSON.parse(raw) as MessageRecord;
      if (rec && typeof rec.id === 'string' && typeof rec.message === 'string') out.push(rec);
    } catch {
      // skip unreadable/corrupt entries
    }
  }
  return out.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (!/^[a-z0-9-]+$/i.test(id) || id.length > 64) return false;
  try {
    await unlink(path.join(DIR, `${id}.json`));
    return true;
  } catch {
    return false;
  }
}
