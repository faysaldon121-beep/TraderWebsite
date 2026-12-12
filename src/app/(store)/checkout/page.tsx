'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useCart } from '@/components/cart-provider';
import { BUSINESS } from '@/lib/content';
import catalogLite from '@/data/catalog-lite.json';
import type { CatalogItem } from '@/lib/types';

const CATALOG = catalogLite as unknown as CatalogItem[];
const byId = new Map(CATALOG.map((p) => [p.id, p]));
const SHIPPING_FEE = 250;
const FREE_OVER = BUSINESS.freeShippingOver;

interface CheckoutResponse {
  ok: boolean;
  orderNumber?: string;
  token?: string;
  error?: string;
  field?: string;
  issues?: { field: string; message: string }[];
}

/** Map an API field path ("customer.name") to the form input id ("co-name"). */
const FIELD_ID: Record<string, string> = {
  'customer.name': 'co-name',
  'customer.phone': 'co-phone',
  'customer.email': 'co-email',
  'customer.city': 'co-city',
  'customer.address': 'co-address',
  'customer.notes': 'co-notes',
};

export default function CheckoutPage() {
  const { lines, subtotal, ready, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [fieldErr, setFieldErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Faisalabad',
    address: '',
    notes: '',
  });

  const items = useMemo(
    () =>
      lines
        .map((l) => ({ line: l, p: byId.get(l.id) }))
        .filter((x): x is { line: { id: string; qty: number }; p: CatalogItem } => Boolean(x.p)),
    [lines],
  );

  if (!ready) {
    return <div className="container-x py-24 text-center text-slate-500">Loading checkout…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-24 text-center">
        <div className="text-6xl">🛒</div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Nothing to check out</h1>
        <Link href="/products" className="btn-primary mt-6">Browse Products</Link>
      </div>
    );
  }

  const shipping = subtotal >= FREE_OVER ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  function set(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setFieldErr(null);
    setIssues([]);
  }

  function markErrors(data: CheckoutResponse) {
    const list = (data.issues ?? []).filter((i) => i.message).map((i) => i.message);
    setIssues(list.length > 1 ? list : []);
    const bad = data.field ?? '';
    const inputId = FIELD_ID[bad] ?? null;
    setFieldErr(inputId);
    if (inputId) {
      const el = document.getElementById(inputId);
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((x) => ({ id: x.line.id, qty: x.line.qty })),
          customer: {
            name: form.name,
            phone: form.phone,
            email: form.email || undefined,
            city: form.city,
            address: form.address,
            notes: form.notes || undefined,
          },
        }),
      });
      const data = (await res.json()) as CheckoutResponse;
      if (!res.ok || !data.ok || !data.orderNumber || !data.token) {
        setError(data.error || 'Could not place the order. Please try again.');
        markErrors(data);
        return;
      }
      clear();
      router.push(`/order/${data.orderNumber}?t=${data.token}`);
    } catch {
      setError('Network error — please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = (id: string) => `input ${fieldErr === id ? 'border-red-400 ring-2 ring-red-100' : ''}`;

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Checkout</h1>
      <p className="mt-2 text-slate-500">
        Pay when your order arrives. We&apos;ll call or message to confirm the details before dispatch.
      </p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form className="card p-6 sm:p-8" onSubmit={onSubmit} noValidate>
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700" role="alert">
              <p>⚠ {error}</p>
              {issues.length > 1 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 font-medium">
                  {issues.map((msg, i) => (
                    <li key={i}>{msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="co-name">Full name *</label>
              <input id="co-name" className={inputCls('co-name')} value={form.name} onChange={(e) => set('name', e.target.value)} required maxLength={80} autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="co-phone">Phone (WhatsApp) *</label>
              <input id="co-phone" type="tel" className={inputCls('co-phone')} value={form.phone} onChange={(e) => set('phone', e.target.value)} required placeholder="03xx-xxxxxxx" autoComplete="tel" />
            </div>
            <div>
              <label className="label" htmlFor="co-email">Email (optional)</label>
              <input id="co-email" type="email" className={inputCls('co-email')} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="co-city">City *</label>
              <input id="co-city" className={inputCls('co-city')} value={form.city} onChange={(e) => set('city', e.target.value)} required maxLength={60} autoComplete="address-level2" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="co-address">Delivery address *</label>
              <textarea id="co-address" className={`${inputCls('co-address')} min-h-[90px] resize-y`} value={form.address} onChange={(e) => set('address', e.target.value)} required minLength={10} maxLength={300} placeholder="Street, area, landmark…" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="co-notes">Order notes (optional)</label>
              <textarea id="co-notes" className="input min-h-[70px] resize-y" value={form.notes} onChange={(e) => set('notes', e.target.value)} maxLength={500} />
            </div>
          </div>
          <button className="btn-primary mt-6 h-12 w-full text-base" type="submit" disabled={submitting}>
            {submitting ? 'Placing order…' : `Place Order — ${fmt(total)}`}
          </button>
          <p className="mt-3 text-xs text-slate-400">
            By placing this order you agree to our <Link href="/policies/terms" className="font-semibold text-blue-600">Terms</Link>,{' '}
            <Link href="/policies/returns" className="font-semibold text-blue-600">Returns</Link> and{' '}
            <Link href="/policies/privacy" className="font-semibold text-blue-600">Privacy</Link> policies.
          </p>
        </form>

        <div className="card p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Your Order</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {items.map(({ line, p }) => (
              <div className="flex items-center justify-between gap-3 py-3" key={line.id}>
                <span className="flex min-w-0 items-center gap-3">
                  {p.image && (
                    <Image src={p.image} alt="" width={40} height={40} className="h-10 w-10 rounded-lg border border-slate-100 object-contain" />
                  )}
                  <span className="min-w-0">
                    <span className="line-clamp-1 text-sm font-semibold text-slate-900">{p.name}</span>
                    <span className="block text-xs text-slate-400">×{line.qty}</span>
                  </span>
                </span>
                <b className="shrink-0 text-sm text-slate-900">{fmt(p.price * line.qty)}</b>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span><span className="font-semibold">{fmt(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span><span className="font-semibold">{shipping === 0 ? 'FREE' : fmt(shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
              <span>Total</span><span>{fmt(total)}</span>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Questions? Call/WhatsApp <a href={BUSINESS.phoneHref} className="font-semibold text-blue-600">{BUSINESS.phone}</a>
          </p>
        </div>
      </div>
    </div>
  );
}

function fmt(n: number): string {
  return `₨ ${Math.round(n).toLocaleString('en-US')}`;
}
