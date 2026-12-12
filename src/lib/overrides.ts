import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Product overrides — admin edits persist at runtime without a database.
 * data/overrides.json maps product id -> partial patch applied on top of the
 * build-time catalogue. Atomic writes; mtime-based cache for cheap reads.
 */

const FILE = process.env.OVERRIDE_DATA_FILE || path.join(process.cwd(), 'data', 'overrides.json');

export interface ProductOverride {
  price?: number;
  oldPrice?: number | null;
  stockQty?: number | null;
  availability?: 'InStock' | 'OutOfStock';
  description?: string | null;
  updatedAt?: string;
}

type OverrideMap = Record<string, ProductOverride>;

let cache: { data: OverrideMap; mtime: number } | null = null;

function readOverrides(): OverrideMap {
  try {
    const mtime = statSync(FILE).mtimeMs;
    if (cache && cache.mtime === mtime) return cache.data;
    const data = JSON.parse(readFileSync(FILE, 'utf8')) as OverrideMap;
    cache = { data, mtime };
    return data;
  } catch {
    return {};
  }
}

function writeOverrides(map: OverrideMap): void {
  mkdirSync(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  writeFileSync(tmp, JSON.stringify(map, null, 1), 'utf8');
  renameSync(tmp, FILE); // atomic on same filesystem
  cache = null;
}

export function getOverride(id: string): ProductOverride | undefined {
  return readOverrides()[id];
}

export function allOverrides(): OverrideMap {
  return readOverrides();
}

export function setOverride(id: string, patch: ProductOverride): ProductOverride {
  const map = readOverrides();
  const next: ProductOverride = { ...map[id], ...patch, updatedAt: new Date().toISOString() };
  map[id] = next;
  writeOverrides(map);
  return next;
}

export function clearOverride(id: string): boolean {
  const map = readOverrides();
  if (!(id in map)) return false;
  delete map[id];
  writeOverrides(map);
  return true;
}
