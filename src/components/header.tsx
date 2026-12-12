'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useCart } from './cart-provider';
import { CATEGORIES_CLIENT } from './categories-client';

interface SearchHit {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
}

function formatPkr(n: number): string {
  return `₨ ${Math.round(n).toLocaleString('en-US')}`;
}

export default function Header({ siteName }: { siteName: string }) {
  const { count, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setHits([]);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setHits([]);
        setMenuOpen(false);
      }
    }
    document.addEventListener('click', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('click', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, []);

  function onSearchChange(value: string) {
    setQ(value);
    if (debounce.current) clearTimeout(debounce.current);
    const term = value.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    setSearching(true);
    debounce.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(term)}&limit=6`, {
          headers: { Accept: 'application/json' },
        });
        const data = await res.json();
        setHits(data.ok ? data.items : []);
      } catch {
        setHits([]);
      } finally {
        setSearching(false);
      }
    }, 250);
  }

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 text-white shadow-lg backdrop-blur-md">
      <div className="container-x flex flex-wrap items-center gap-x-5 gap-y-2 py-2.5">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label={`${siteName} home`}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1 shadow-md transition group-hover:ring-2 group-hover:ring-blue-400">
            <Image src="/branding/logo.png" alt="" width={38} height={38} priority />
          </span>
          <span className="hidden text-[15px] font-bold tracking-tight sm:block">
            {siteName}
          </span>
        </Link>

        <div className="relative order-last w-full flex-[1_1_320px] sm:order-none sm:max-w-xl" ref={boxRef}>
          <form action="/products" method="GET" role="search" className="flex">
            <input
              type="search"
              name="q"
              placeholder="Search GPUs, processors, casings…"
              value={q}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search products"
              maxLength={80}
              autoComplete="off"
              className="h-11 w-full rounded-l-xl border border-white/10 bg-white/10 px-4 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-blue-400 focus:bg-white/15"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-11 w-12 rounded-r-xl bg-blue-600 text-white transition hover:bg-blue-500"
            >
              🔍
            </button>
          </form>
          {hits.length > 0 && (
            <ul className="search-hits absolute inset-x-0 top-[52px] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
              {hits.map((h) => (
                <li key={h.id}>
                  <Link
                    href={`/products/${h.slug}`}
                    onClick={() => setHits([])}
                    className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-blue-50"
                  >
                    {h.image && (
                      <Image
                        src={h.image}
                        alt=""
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-lg border border-slate-100 object-contain"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{h.name}</span>
                    <span className="text-sm font-extrabold text-blue-600">{formatPkr(h.price)}</span>
                  </Link>
                </li>
              ))}
              <li className="border-t border-slate-100">
                <Link
                  href={`/products?q=${encodeURIComponent(q)}`}
                  onClick={() => setHits([])}
                  className="block px-3 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                >
                  See all results →
                </Link>
              </li>
            </ul>
          )}
          {searching && hits.length === 0 && (
            <span className="absolute left-2 top-[54px] text-xs text-slate-400">Searching…</span>
          )}
        </div>

        <nav className="ml-auto flex items-center gap-1 text-sm font-semibold" aria-label="Main navigation">
          <Link href="/products" className="rounded-lg px-3 py-2 text-slate-200 transition hover:bg-white/10 hover:text-white">
            Shop
          </Link>
          <div className="nav-dropdown relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg px-3 py-2 text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Categories ▾
            </button>
            {menuOpen && (
              <ul className="dropdown-menu absolute left-0 top-11 z-50 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 text-slate-900 shadow-2xl">
                {CATEGORIES_CLIENT.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/categories/${c.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-sm font-medium transition hover:bg-blue-50"
                    >
                      <span>{c.name}</span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-600">
                        {c.count}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link href="/track" className="rounded-lg px-3 py-2 text-slate-200 transition hover:bg-white/10 hover:text-white">
            Track Order
          </Link>
          <Link href="/contact" className="hidden rounded-lg px-3 py-2 text-slate-200 transition hover:bg-white/10 hover:text-white md:block">
            Contact
          </Link>
          <Link
            href="/cart"
            className="cart-link relative ml-1 rounded-lg px-3 py-2 text-white transition hover:bg-white/10"
            aria-label={`Cart, ${count} items`}
          >
            🛒 <span className="hidden sm:inline">Cart</span>
            {ready && count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-extrabold text-slate-900 shadow">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
