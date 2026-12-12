'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/components/cart-provider';
import QtyInput from '@/components/qty-input';
import { BUSINESS } from '@/lib/content';
import catalogLite from '@/data/catalog-lite.json';
import type { CatalogItem } from '@/lib/types';

const CATALOG = catalogLite as unknown as CatalogItem[];
const byId = new Map(CATALOG.map((p) => [p.id, p]));
const SHIPPING_FEE = 250;
const FREE_OVER = BUSINESS.freeShippingOver;

export default function CartPage() {
  const { lines, subtotal, ready, setQty, remove, clear } = useCart();

  if (!ready) {
    return (
      <div className="container-x py-24 text-center">
        <div className="text-5xl">🛒</div>
        <p className="mt-3 text-slate-500">Loading cart…</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <div className="text-6xl">🛒</div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Have a look around and add the parts you need.</p>
        <Link href="/products" className="btn-primary mt-6">Browse parts →</Link>
      </div>
    );
  }

  const shipping = subtotal >= FREE_OVER ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = FREE_OVER - subtotal;

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Shopping Cart</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-6">
          {lines.map((line) => {
            const p = byId.get(line.id);
            if (!p) return null;
            return (
              <div className="cart-line flex items-center gap-4 border-b border-slate-100 py-4 last:border-0" key={line.id}>
                <Link href={`/products/${p.slug}`} tabIndex={-1} className="shrink-0">
                  {p.image ? (
                    <Image
                      src={p.image}
                      alt={p.name}
                      width={76}
                      height={76}
                      className="h-[76px] w-[76px] rounded-xl border border-slate-200 bg-white object-contain p-1"
                    />
                  ) : (
                    <span className="text-3xl">📦</span>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${p.slug}`} className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-blue-600">
                    {p.name}
                  </Link>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {p.brand} · {formatLinePrice(p.price)}
                  </div>
                </div>
                <QtyInput id={line.id} qty={line.qty} onChange={setQty} />
                <span className="cart-line-price w-24 text-right text-sm font-extrabold text-slate-900">
                  {formatLinePrice(p.price * line.qty)}
                </span>
                <button
                  type="button"
                  onClick={() => remove(line.id)}
                  className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold text-red-600 transition hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            );
          })}
          <div className="mt-5 flex justify-between">
            <Link href="/products" className="btn-secondary">← Continue Shopping</Link>
            <button
              type="button"
              onClick={clear}
              className="rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
            >
              Clear cart
            </button>
          </div>
        </div>

        <div className="card space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>
          {remaining > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm font-semibold text-amber-700">
              Add {formatLinePrice(remaining)} more and delivery is free.
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-700">
              Good news—delivery is free for this order.
            </div>
          )}
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span><span className="font-semibold">{formatLinePrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span><span className="font-semibold">{shipping === 0 ? 'FREE' : formatLinePrice(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
              <span>Total</span><span>{formatLinePrice(total)}</span>
            </div>
          </div>
          <Link href="/checkout" className="btn-primary w-full py-3 text-base">
            Proceed to Checkout →
          </Link>
          <p className="text-center text-xs text-slate-400">
            Cash on delivery · Order confirmed via WhatsApp
          </p>
        </div>
      </div>
    </div>
  );
}

function formatLinePrice(n: number): string {
  return `₨ ${Math.round(n).toLocaleString('en-US')}`;
}
