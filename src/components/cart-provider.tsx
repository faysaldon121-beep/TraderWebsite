'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CatalogItem } from '@/lib/types';

export interface CartLine {
  id: string;
  qty: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'amt_cart_v1';
const MAX_QTY_PER_ITEM = 20;

function parseStored(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x.id === 'string' && /^P\d{3}$/.test(x.id) && Number.isInteger(x.qty))
      .map((x) => ({ id: x.id, qty: Math.min(Math.max(1, Math.floor(x.qty)), MAX_QTY_PER_ITEM) }))
      .slice(0, 30);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [catalog, setCatalog] = useState<Record<string, { price: number }>>({});
  const [ready, setReady] = useState(false);

  // Load cart + price map on mount (prices come from the shipped static catalog,
  // and are always re-verified server-side at checkout).
  useEffect(() => {
    setLines(parseStored(window.localStorage.getItem(STORAGE_KEY)));
    import('@/data/catalog-lite.json').then((m) => {
      const map: Record<string, { price: number }> = {};
      for (const p of m.default as unknown as { id: string; price: number }[]) map[p.id] = { price: p.price };
      setCatalog(map);
    });
    setReady(true);
  }, []);

  // Persist cart
  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((id: string, qty = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === id);
      if (existing) {
        return prev.map((l) => (l.id === id ? { ...l, qty: Math.min(l.qty + qty, MAX_QTY_PER_ITEM) } : l));
      }
      return [...prev, { id, qty: Math.min(qty, MAX_QTY_PER_ITEM) }].slice(0, 30);
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => l.id !== id)
        : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, MAX_QTY_PER_ITEM) } : l)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = lines.reduce((s, l) => s + (catalog[l.id]?.price ?? 0) * l.qty, 0);
    return { lines, count, subtotal, ready, add, setQty, remove, clear };
  }, [lines, catalog, ready, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
