'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ProductEditForm({
  id,
  initial,
  hasOverride,
  overrideUpdatedAt,
}: {
  id: string;
  initial: {
    price: number;
    oldPrice: number | null;
    stockQty: number | null;
    availability: 'InStock' | 'OutOfStock';
    description: string;
  };
  hasOverride: boolean;
  overrideUpdatedAt?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    price: String(initial.price),
    oldPrice: initial.oldPrice === null ? '' : String(initial.oldPrice),
    stockQty: initial.stockQty === null ? '' : String(initial.stockQty),
    availability: initial.availability,
    description: initial.description,
  });
  const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [edited, setEdited] = useState(hasOverride);

  function set(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    setError(null);

    const price = Number(form.price);
    if (!Number.isFinite(price) || price < 0 || price > 500000) {
      setState('error');
      setError('Price must be a number between 0 and 500,000');
      return;
    }
    const oldPrice = form.oldPrice.trim() === '' ? null : Number(form.oldPrice);
    if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
      setState('error');
      setError('Old price must be empty or a valid number');
      return;
    }
    const stockQty = form.stockQty.trim() === '' ? null : Math.floor(Number(form.stockQty));
    if (stockQty !== null && (!Number.isInteger(stockQty) || stockQty < 0 || stockQty > 999)) {
      setState('error');
      setError('Stock must be empty or an integer 0–999');
      return;
    }

    try {
      const res = await fetch('/api/admin/products/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          price,
          oldPrice,
          stockQty,
          availability: form.availability,
          description: form.description.trim() === '' ? null : form.description.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState('saved');
        setEdited(true);
        router.refresh();
        setTimeout(() => setState('idle'), 2500);
      } else {
        setState('error');
        setError(data.error || 'Save failed');
      }
    } catch {
      setState('error');
      setError('Network error — try again.');
    }
  }

  async function reset() {
    if (!window.confirm('Restore original scraped values for this product?')) return;
    setState('busy');
    try {
      const res = await fetch('/api/admin/products/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        router.refresh();
        router.push('/admin/products');
      } else {
        setState('error');
        setError(data.error || 'Reset failed');
      }
    } catch {
      setState('error');
      setError('Network error — try again.');
    }
  }

  return (
    <form onSubmit={save}>
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700" role="alert">
          ⚠ {error}
        </div>
      )}
      {edited && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
          ✏️ This product has admin edits
          {overrideUpdatedAt ? ` (saved ${new Date(overrideUpdatedAt).toLocaleString('en-PK')})` : ''}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="pf-price">Price (PKR) *</label>
          <input id="pf-price" type="number" min={0} max={500000} step={1} className="input" value={form.price} onChange={(e) => set('price', e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="pf-old">Old price (blank = none)</label>
          <input id="pf-old" type="number" min={0} max={500000} step={1} className="input" value={form.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="pf-stock">Stock qty (blank = unknown)</label>
          <input id="pf-stock" type="number" min={0} max={999} step={1} className="input" value={form.stockQty} onChange={(e) => set('stockQty', e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="pf-avail">Availability</label>
          <select id="pf-avail" className="input" value={form.availability} onChange={(e) => set('availability', e.target.value)}>
            <option value="InStock">In Stock</option>
            <option value="OutOfStock">Out of Stock</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="pf-desc">Description (blank = none)</label>
          <textarea id="pf-desc" className="input min-h-[140px] resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} maxLength={5000} rows={6} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className="btn-primary" type="submit" disabled={state === 'busy'}>
          {state === 'busy' ? 'Saving…' : state === 'saved' ? '✓ Saved — live on store' : 'Save Changes'}
        </button>
        {edited && (
          <button className="btn-secondary" type="button" onClick={reset} disabled={state === 'busy'}>
            Reset to Original
          </button>
        )}
      </div>
    </form>
  );
}
