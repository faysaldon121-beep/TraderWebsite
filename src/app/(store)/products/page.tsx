import Link from 'next/link';
import type { Metadata } from 'next';
import Filters from '@/components/filters';
import ProductCard from '@/components/product-card';
import { searchProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'All Products',
  description: 'Browse all PC hardware — graphic cards, processors, motherboards, casings and more.',
};

const PAGE_SIZE = 24;

function clampInt(v: string | undefined, lo: number, hi: number): number | undefined {
  if (!v) return undefined;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return undefined;
  return Math.floor(n);
}

type SP = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q)?.slice(0, 80) || undefined;
  const category = one(sp.category) || undefined;
  const brand = one(sp.brand) || undefined;
  const sortParam = one(sp.sort);
  const sort = ['featured', 'price-asc', 'price-desc', 'name', 'discount'].includes(sortParam ?? '')
    ? (sortParam as 'featured' | 'price-asc' | 'price-desc' | 'name' | 'discount')
    : 'featured';
  const availabilityParam = one(sp.availability);
  const availability =
    availabilityParam === 'InStock' || availabilityParam === 'OutOfStock' ? availabilityParam : undefined;
  const min = clampInt(one(sp.min), 0, 500_000);
  const max = clampInt(one(sp.max), 0, 500_000);
  const page = clampInt(one(sp.page), 1, 100) ?? 1;

  const result = searchProducts({ q, category, brand, sort, availability, min, max, page, perPage: PAGE_SIZE });

  function pageHref(n: number): string {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (brand) params.set('brand', brand);
    if (sort !== 'featured') params.set('sort', sort);
    if (availability) params.set('availability', availability);
    if (min !== undefined) params.set('min', String(min));
    if (max !== undefined) params.set('max', String(max));
    if (n > 1) params.set('page', String(n));
    const s = params.toString();
    return `/products${s ? `?${s}` : ''}`;
  }

  const linkCls = 'rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-500 hover:text-blue-600';

  return (
    <div className="container-x py-8">
      <nav className="text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-700">All Products</span>
      </nav>
      <div className="mt-3 mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {q ? <>Search: &ldquo;{q}&rdquo;</> : 'All Products'}
        </h1>
        <span className="text-sm text-slate-500">
          {result.total} product{result.total === 1 ? '' : 's'} found
        </span>
      </div>

      <Filters current={{ category, brand, sort, availability, min: min !== undefined ? String(min) : undefined, max: max !== undefined ? String(max) : undefined, q }} />

      {result.items.length === 0 ? (
        <div className="card mx-auto max-w-lg p-12 text-center">
          <div className="text-5xl">🔍</div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No products matched</h2>
          <p className="mt-2 text-sm text-slate-500">Try a different search or clear the filters.</p>
          <Link href="/products" className="btn-primary mt-6">Browse all products</Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {result.items.map((p, i) => (
              <ProductCard key={p.id} p={p} priority={i < 4} />
            ))}
          </div>
          {result.pages > 1 && (
            <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
              {result.page > 1 ? (
                <Link href={pageHref(result.page - 1)} className={linkCls}>← Prev</Link>
              ) : (
                <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-300">← Prev</span>
              )}
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) =>
                n === result.page ? (
                  <span key={n} aria-current="page" className="rounded-xl border border-blue-600 bg-blue-600 px-3.5 py-2 text-sm font-bold text-white shadow">
                    {n}
                  </span>
                ) : (
                  <Link key={n} href={pageHref(n)} className={linkCls}>{n}</Link>
                ),
              )}
              {result.page < result.pages ? (
                <Link href={pageHref(result.page + 1)} className={linkCls}>Next →</Link>
              ) : (
                <span className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-300">Next →</span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
