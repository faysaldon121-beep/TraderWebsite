'use client';

import { useState } from 'react';
import { maskPhone } from '@/lib/format';

interface TrackedOrder {
  number: string;
  status: string;
  createdAt: string;
  total: number;
  items: { name: string; qty: number }[];
  customer: { name: string; phoneMasked: string; city: string };
}

export default function TrackPage() {
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOrder(null);
    setBusy(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: number.trim().toUpperCase(), phone: phone.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.ok) setOrder(data.order as TrackedOrder);
      else setError(data.error || 'Order not found — check the number and phone.');
    } catch {
      setError('Network error — please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Where&apos;s my order?</h1>
        <p className="mt-2 text-slate-500">Enter the order number and phone number you used at checkout.</p>
        <form className="card mt-6 p-6" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="tr-number">Order number</label>
              <input
                id="tr-number"
                className="input font-mono"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="AMT-XXXXXXXX"
                required
                pattern="AMT-[A-Za-z0-9]{8}"
                autoComplete="off"
              />
            </div>
            <div>
              <label className="label" htmlFor="tr-phone">Phone used at checkout</label>
              <input id="tr-phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx-xxxxxxx" required />
            </div>
          </div>
          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700" role="alert">
              ⚠ {error}
            </div>
          )}
          <button className="btn-primary mt-5 w-full" type="submit" disabled={busy}>
            {busy ? 'Checking…' : 'Find My Order'}
          </button>
        </form>

        {order && (
          <div className="card mt-5 p-6">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-slate-950 px-3.5 py-1.5 font-mono text-sm font-bold tracking-widest text-white">
                {order.number}
              </span>
              <span className={`status-chip chip-${order.status}`}>{order.status.toUpperCase()}</span>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Placed {new Date(order.createdAt).toLocaleString('en-PK')} · For {order.customer.name} (
              {maskPhone(order.customer.phoneMasked)}) · {order.customer.city}
            </p>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((i, n) => (
                <div className="py-2.5 text-sm" key={n}>
                  <span className="font-semibold text-slate-800">{i.name}</span>
                  <span className="text-slate-400"> ×{i.qty}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total (COD)</span>
              <span>₨ {Math.round(order.total).toLocaleString('en-US')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
