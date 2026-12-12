import Link from 'next/link';
import type { Metadata } from 'next';
import { getOrder, publicOrder, verifyOrderToken } from '@/lib/orders';
import { orderWhatsAppText, whatsappLink } from '@/lib/format';

export const metadata: Metadata = { title: 'Order Confirmation', robots: { index: false } };

export const dynamic = 'force-dynamic';

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { number } = await params;
  const sp = await searchParams;
  const token = Array.isArray(sp.t) ? sp.t[0] : sp.t;

  if (!token || !verifyOrderToken(number, token)) {
    return (
      <div className="container-x py-24 text-center">
        <div className="text-6xl">🔒</div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Confirmation link invalid</h1>
        <p className="mx-auto mt-2 max-w-md text-slate-500">
          Order details are protected. Use the link from your confirmation, or track your order with your phone number.
        </p>
        <Link href="/track" className="btn-primary mt-6">Track Order</Link>
      </div>
    );
  }

  const record = await getOrder(number);
  if (!record || record.number !== number) {
    return (
      <div className="container-x py-24 text-center">
        <div className="text-6xl">📦</div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Order not found</h1>
        <Link href="/products" className="btn-primary mt-6">Back to Shop</Link>
      </div>
    );
  }

  const o = publicOrder(record);
  const waUrl = whatsappLink(orderWhatsAppText(o.number, o.items, o.total, o.shippingFee));

  return (
    <div className="container-x py-10">
      <div className="card mx-auto max-w-2xl p-8 sm:p-10">
        <div className="text-center">
          <div className="text-5xl">🎉</div>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Thanks, {o.customer.name}.</h1>
          <p className="mt-2 text-slate-500">
            We&apos;ve received your order. We&apos;ll call or message to confirm it before dispatch.
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="rounded-lg bg-slate-950 px-4 py-1.5 font-mono text-sm font-bold tracking-widest text-white">
              {o.number}
            </span>
            <span className={`status-chip chip-${o.status}`}>{o.status.toUpperCase()}</span>
          </div>
        </div>

        <div className="mt-8 divide-y divide-slate-100">
          {o.items.map((i) => (
            <div className="flex items-center justify-between gap-3 py-3 text-sm" key={i.id}>
              <Link href={`/products/${i.slug}`} className="min-w-0 hover:text-blue-600">
                <span className="line-clamp-1 font-semibold text-slate-900">{i.name}</span>
                <span className="text-slate-400"> ×{i.qty}</span>
              </Link>
              <b className="shrink-0">₨ {Math.round(i.price * i.qty).toLocaleString('en-US')}</b>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span><span className="font-semibold">₨ {Math.round(o.subtotal).toLocaleString('en-US')}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span className="font-semibold">{o.shippingFee === 0 ? 'FREE' : `₨ ${Math.round(o.shippingFee).toLocaleString('en-US')}`}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
            <span>Total (Cash on Delivery)</span>
            <span>₨ {Math.round(o.total).toLocaleString('en-US')}</span>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Delivering to: {o.customer.city} · Phone: {o.customer.phoneMasked}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 sm:flex-none">
            Send order on WhatsApp →
          </a>
          <Link href="/products" className="btn-secondary">Continue Shopping</Link>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Save this page link — it&apos;s your receipt. You can also check status anytime from{' '}
          <Link href="/track" className="font-semibold text-blue-600">Track Order</Link> using your phone number.
        </p>
      </div>
    </div>
  );
}
