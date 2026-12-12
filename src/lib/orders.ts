import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  CATEGORIES,
  PRODUCTS,
  getProductById,
} from './products';
import type { OrderCustomer, OrderItem, OrderRecord, ProductQuery } from './types';

/**
 * Order engine — server-only.
 * Orders are persisted as signed JSON files under data/orders/ (atomic writes).
 * Every record carries an HMAC-SHA256 integrity tag keyed by ORDER_SECRET,
 * so tampering with files on disk is detectable. Prices/stock are always
 * recomputed from the server catalogue — client values are never trusted.
 */

const ORDER_DIR = process.env.ORDER_DATA_DIR || path.join(process.cwd(), 'data', 'orders');

function getSecret(): string {
  const s = process.env.ORDER_SECRET;
  if (!s || s.length < 24) {
    throw new Error('ORDER_SECRET is missing or too short — set it in .env.local');
  }
  return s;
}

function mac(number: string, payload: Record<string, unknown>): string {
  return createHmac('sha256', getSecret()).update(number + JSON.stringify(payload)).digest('hex');
}

/** Short confirmation token bound to the order number (for /order/[number]?t=). */
export function orderToken(number: string): string {
  return createHmac('sha256', getSecret()).update('token:' + number).digest('hex').slice(0, 24);
}

export function verifyOrderToken(number: string, token: string): boolean {
  const expected = Buffer.from(orderToken(number));
  const given = Buffer.from(token ?? '');
  return expected.length === given.length && timingSafeEqual(expected, given);
}

function safeOrderPath(number: string): string {
  if (!/^AMT-[A-Z0-9]{8}$/.test(number)) throw new Error('Malformed order number');
  return path.join(ORDER_DIR, `${number}.json`);
}

export function shippingSettings(): { fee: number; freeOver: number } {
  return {
    fee: Number(process.env.SHIPPING_FEE ?? 250),
    freeOver: Number(process.env.FREE_SHIPPING_OVER ?? 5000),
  };
}

export interface CreateOrderResult {
  record: OrderRecord;
  token: string;
}

export async function createOrder(
  items: { id: string; qty: number }[],
  customer: OrderCustomer,
): Promise<CreateOrderResult> {
  // Resolve items strictly against the server-side catalogue
  const resolved: OrderItem[] = [];
  for (const it of items.slice(0, 30)) {
    const p = getProductById(it.id);
    if (!p) throw new Error(`Unknown product ${it.id}`);
    if (p.availability !== 'InStock') throw new Error(`Out of stock: ${p.name}`);
    const maxQty = Math.min(p.stockQty ?? 10, 20);
    const qty = Math.min(it.qty, maxQty);
    const existing = resolved.find((r) => r.id === p.id);
    if (existing) existing.qty = Math.min(existing.qty + qty, maxQty);
    else resolved.push({ id: p.id, slug: p.slug, name: p.name, price: p.price, qty });
  }
  if (resolved.length === 0) throw new Error('No valid items in order');

  const { fee, freeOver } = shippingSettings();
  const subtotal = resolved.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal >= freeOver ? 0 : fee;
  const total = subtotal + shippingFee;

  const number = 'AMT-' + randomBytes(5).toString('hex').toUpperCase().slice(0, 8);
  const record: Omit<OrderRecord, 'mac'> = {
    number,
    createdAt: new Date().toISOString(),
    status: 'pending',
    items: resolved,
    subtotal,
    shippingFee,
    total,
    customer,
  };
  const full: OrderRecord = { ...record, mac: mac(number, record) };

  await mkdir(ORDER_DIR, { recursive: true });
  const file = safeOrderPath(number);
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, JSON.stringify(full, null, 1), 'utf8');
  await rename(tmp, file); // atomic on same filesystem

  return { record: full, token: orderToken(number) };
}

export async function getOrder(number: string): Promise<OrderRecord | null> {
  let raw: string;
  try {
    raw = await readFile(safeOrderPath(number), 'utf8');
  } catch {
    return null;
  }
  let parsed: OrderRecord;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const { mac: storedMac, ...rest } = parsed;
  const expected = mac(parsed.number, rest);
  const a = Buffer.from(expected);
  const b = Buffer.from(storedMac ?? '');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null; // tampered or foreign file
  return parsed;
}

/** Public (masked) projection of an order for display. */
export function publicOrder(o: OrderRecord) {
  const { customer, mac: _mac, ...rest } = o;
  const digits = customer.phone.replace(/\D/g, '');
  return {
    ...rest,
    customer: {
      name: customer.name,
      phoneMasked: `${digits.slice(0, 3)} •••• ${digits.slice(-3)}`,
      city: customer.city,
    },
  };
}

export async function trackOrder(number: string, phone: string): Promise<OrderRecord | null> {
  const o = await getOrder(number);
  if (!o) return null;
  const stored = o.customer.phone.replace(/\D/g, '').slice(-8);
  const given = phone.replace(/\D/g, '').slice(-8);
  if (!stored || stored !== given) return null;
  return o;
}

/** List all orders (newest first), skipping tampered/corrupt files. Admin only. */
export async function listOrders(): Promise<OrderRecord[]> {
  let names: string[] = [];
  try {
    names = await readdir(ORDER_DIR);
  } catch {
    return [];
  }
  const out: OrderRecord[] = [];
  for (const name of names.filter((n) => n.endsWith('.json')).slice(0, 500)) {
    const rec = await getOrder(name.replace(/\.json$/, ''));
    if (rec) out.push(rec);
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Update order status (admin) — re-signs the record so integrity stays valid. */
export async function updateOrderStatus(
  number: string,
  status: OrderRecord['status'],
): Promise<OrderRecord | null> {
  const rec = await getOrder(number);
  if (!rec) return null;
  const { mac: _oldMac, ...rest } = rec;
  const updated = { ...rest, status };
  const full: OrderRecord = { ...updated, mac: mac(number, updated) };
  const file = safeOrderPath(number);
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  await writeFile(tmp, JSON.stringify(full, null, 1), 'utf8');
  await rename(tmp, file);
  return full;
}

/** Simple catalogue stats for the orders API response. */
export function categoryCounts(): Record<string, number> {
  return Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.count]));
}

export function allProductsQueryDefault(): ProductQuery {
  return { sort: 'featured' };
}

export const CATALOG_SIZE = PRODUCTS.length;
