import { createOrder, publicOrder, shippingSettings } from '@/lib/orders';
import { orderWhatsAppText, whatsappLink } from '@/lib/format';
import { isCrossOrigin, jsonError, jsonOk, orderInputSchema, readJson } from '@/lib/security';

export const dynamic = 'force-dynamic';

/**
 * POST /api/orders — place a cash-on-delivery order.
 * Security: origin check (middleware + here), Zod validation, 32 KB body cap,
 * rate limited via middleware. Prices & stock are recomputed server-side only.
 */
export async function POST(req: Request) {
  if (isCrossOrigin(req)) return jsonError(403, 'Cross-origin request rejected');

  const parsed = await readJson(req, orderInputSchema);
  if (!parsed.ok) return parsed.response;

  const email = parsed.data.customer.email || undefined;
  const notes = parsed.data.customer.notes || undefined;

  try {
    const { record, token } = await createOrder(parsed.data.items, {
      ...parsed.data.customer,
      email,
      notes,
    });
    const waUrl = whatsappLink(orderWhatsAppText(record.number, record.items, record.total, record.shippingFee));
    return jsonOk(
      {
        order: publicOrder(record),
        orderNumber: record.number,
        token,
        total: record.total,
        shipping: shippingSettings(),
        whatsappUrl: waUrl,
      },
      201,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Order failed';
    return jsonError(400, message);
  }
}
