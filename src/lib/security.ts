import { z } from 'zod';

/** Shared, strict input validation schemas (Zod) — used by every API route.
 *  Every constraint carries a customer-facing message: API errors are shown
 *  directly on the storefront forms, so they must read like a human wrote them. */

const phone = z
  .string()
  .trim()
  .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number, e.g. 0300-1234567.');

export const orderInputSchema = z.object({
  items: z
    .array(
      z.object({
        id: z
          .string()
          .regex(/^P\d{3}$/, 'Sorry, one of the items in your cart is unavailable. Please refresh the page and try again.'),
        qty: z
          .number({ message: 'Item quantity is missing.' })
          .int('Item quantity must be a whole number.')
          .min(1, 'Item quantity must be at least 1.')
          .max(20, 'You can order at most 20 units of one item.'),
      }),
    )
    .min(1, 'Your cart is empty — add at least one product before placing the order.')
    .max(30, 'Your cart has too many items — please place separate orders.'),
  customer: z.object({
    name: z
      .string({ message: 'Please enter your full name.' })
      .trim()
      .min(2, 'Please enter your full name (at least 2 characters).')
      .max(80, 'Your name is too long (maximum 80 characters).'),
    phone,
    email: z
      .string()
      .trim()
      .email('Please enter a valid email address, or leave it empty.')
      .max(120, 'Email is too long (maximum 120 characters).')
      .optional()
      .or(z.literal('')),
    city: z
      .string({ message: 'Please enter your city.' })
      .trim()
      .min(2, 'Please enter your city (at least 2 characters).')
      .max(60, 'City name is too long (maximum 60 characters).'),
    address: z
      .string({ message: 'Please enter your delivery address.' })
      .trim()
      .min(10, 'Please enter your complete delivery address — house, street and area (at least 10 characters).')
      .max(300, 'Address is too long (maximum 300 characters).'),
    notes: z
      .string()
      .trim()
      .max(500, 'Order notes are limited to 500 characters.')
      .optional()
      .or(z.literal('')),
  }),
});

export const trackOrderSchema = z.object({
  number: z
    .string({ message: 'Please enter your order number.' })
    .trim()
    .regex(/^AMT-[A-Z0-9]{8}$/, 'Order numbers look like AMT-1A2B3C4D — please double-check yours.'),
  phone,
});

export const contactSchema = z.object({
  name: z
    .string({ message: 'Please enter your name.' })
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(80, 'Your name is too long (maximum 80 characters).'),
  phone,
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address, or leave it empty.')
    .max(120, 'Email is too long (maximum 120 characters).')
    .optional()
    .or(z.literal('')),
  message: z
    .string({ message: 'Please write your message.' })
    .trim()
    .min(5, 'Please write your message (at least 5 characters).')
    .max(1000, 'Your message is too long (maximum 1000 characters).'),
});

export const searchApiSchema = z.object({
  q: z.string().trim().max(80).optional(),
  category: z.string().trim().max(40).optional(),
  brand: z.string().trim().max(40).optional(),
  min: z.coerce.number().min(0).max(500000).optional(),
  max: z.coerce.number().min(0).max(500000).optional(),
  sort: z.enum(['featured', 'price-asc', 'price-desc', 'name', 'discount']).optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
  limit: z.coerce.number().int().min(1).max(24).optional(),
});

/** Reject requests whose Origin header points at another host (CSRF). */
export function isCrossOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.get('host');
  } catch {
    return true;
  }
}

export function getIp(req: Request): string {
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

export function jsonError(status: number, message: string, extra?: Record<string, unknown>) {
  return Response.json({ ok: false, error: message, ...extra }, { status });
}

export function jsonOk(data: Record<string, unknown>, status = 200) {
  return Response.json({ ok: true, ...data }, { status });
}

/** Parse & validate a JSON body — caps size at 32 KB and never throws. */
export async function readJson<S extends z.ZodTypeAny>(
  req: Request,
  schema: S,
): Promise<{ ok: true; data: z.infer<S> } | { ok: false; response: Response }> {
  const len = Number(req.headers.get('content-length') ?? 0);
  if (len > 32_768) return { ok: false, response: jsonError(413, 'Payload too large') };
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { ok: false, response: jsonError(400, 'Invalid JSON body') };
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    // Human-readable validation errors: the first issue becomes the alert text
    // ("Please enter your full name (at least 2 characters).") and the full list
    // is returned so forms can highlight every offending field.
    const issues = parsed.error.issues.map((i) => ({
      field: i.path.length ? i.path.join('.') : 'form',
      message: i.message,
    }));
    const first = issues[0];
    return {
      ok: false,
      response: jsonError(
        400,
        first?.message ?? 'Something looks wrong in the form — please check it and try again.',
        { field: first?.field ?? '', issues },
      ),
    };
  }
  return { ok: true, data: parsed.data };
}
