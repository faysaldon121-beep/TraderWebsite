'use client';

import { useRef, useState } from 'react';
import { useCart } from './cart-provider';
import { whatsappLink } from '@/lib/format';
import type { CatalogItem } from '@/lib/types';

export default function AddToCart({ product }: { product: CatalogItem }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const [qtyText, setQtyText] = useState('1');
  const focused = useRef(false);
  const out = product.availability !== 'InStock';
  const maxQty = Math.min(product.stockQty ?? 10, 20);

  function commitQty(value: string) {
    const n = Math.floor(Number(value));
    const clamped = Number.isFinite(n) ? Math.min(Math.max(1, n), maxQty) : qty;
    setQty(clamped);
    setQtyText(String(clamped));
  }

  function onAdd() {
    add(product.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-4 border-t border-slate-200 pt-5">
      {!out && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-700">Qty</span>
          <div className="qty-stepper">
            <button
              type="button"
              onClick={() => {
                const next = Math.max(1, qty - 1);
                setQty(next);
                setQtyText(String(next));
              }}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <input
              id="qty"
              type="number"
              inputMode="numeric"
              min={1}
              max={maxQty}
              value={qtyText}
              onFocus={() => (focused.current = true)}
              onChange={(e) => {
                const v = e.target.value;
                if (v === '') {
                  setQtyText('');
                  return;
                }
                setQtyText(v);
                const n = Math.floor(Number(v));
                if (Number.isFinite(n)) setQty(Math.min(Math.max(1, n), maxQty));
              }}
              onBlur={() => {
                focused.current = false;
                commitQty(qtyText);
              }}
            />
            <button
              type="button"
              onClick={() => {
                const next = Math.min(maxQty, qty + 1);
                setQty(next);
                setQtyText(String(next));
              }}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <span className="text-xs text-slate-400">max {maxQty}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary flex-1 sm:flex-none sm:px-8" onClick={onAdd} disabled={out}>
          {out ? 'Out of Stock' : added ? '✓ Added to Cart' : 'Add to Cart'}
        </button>
        {added && (
          <a href="/cart" className="btn-secondary">
            View Cart →
          </a>
        )}
        <a
          className="btn-whatsapp"
          href={whatsappLink(
            `Assalam-o-Alaikum! I want to order:\n\n${product.name}\nPrice: ₨ ${product.price.toLocaleString('en-US')}\n\nPlease confirm availability.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
        >
          Order on WhatsApp
        </a>
      </div>
    </div>
  );
}
