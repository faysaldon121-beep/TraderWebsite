import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { sessionFromRequest } from '@/lib/admin-auth';
import { getProductById } from '@/lib/products';
import { setOverride } from '@/lib/overrides';
import { isCrossOrigin, jsonError, jsonOk, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

const schema = z.object({
  id: z.string({ message: 'Product id is missing.' }).regex(/^P\d{3}$/, 'Unknown product — please refresh the list and try again.'),
  price: z.number({ message: 'Price must be a number.' }).min(0, 'Price cannot be negative.').max(500_000, 'Price is too high (maximum 500,000).').optional(),
  oldPrice: z.number({ message: 'Old price must be a number.' }).min(0, 'Old price cannot be negative.').max(500_000, 'Old price is too high (maximum 500,000).').nullable().optional(),
  stockQty: z.number({ message: 'Stock quantity must be a number.' }).int('Stock quantity must be a whole number.').min(0, 'Stock quantity cannot be negative.').max(999, 'Stock quantity is too high (maximum 999).').nullable().optional(),
  availability: z.enum(['InStock', 'OutOfStock'], { message: 'Availability must be InStock or OutOfStock.' }).optional(),
  description: z.string({ message: 'Description must be text.' }).max(5000, 'Description is limited to 5000 characters.').nullable().optional(),
});

/**
 * POST /api/admin/products/update — persist a product edit as a runtime override.
 * Storefront pages are revalidated immediately so changes go live instantly.
 */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');
  const session = sessionFromRequest(req);
  if (!session) return jsonError(401, 'Admin session required');

  const parsed = await readJson(req, schema);
  if (!parsed.ok) return parsed.response;

  const { id, ...patch } = parsed.data;
  if (!getProductById(id)) return jsonError(404, 'Unknown product id');

  // Drop undefined keys so "not provided" ≠ "clear field"
  const clean = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined),
  );
  if (Object.keys(clean).length === 0) return jsonError(400, 'Nothing to update');

  const saved = setOverride(id, clean);
  revalidatePath('/', 'layout'); // refresh home + catalog + product pages

  return jsonOk({ id, override: saved });
}
