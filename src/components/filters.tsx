import { BRANDS, CATEGORIES, priceBounds } from '@/lib/products';

/**
 * Catalog filters — a plain GET form (works without JavaScript, server-rendered).
 * All values are re-validated server-side before use.
 */
export default function Filters({
  current,
}: {
  current: { category?: string; brand?: string; sort?: string; availability?: string; min?: string; max?: string; q?: string };
}) {
  const bounds = priceBounds();
  const selectCls =
    'h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100';
  return (
    <form className="card mb-6 space-y-4 p-5" action="/products" method="GET">
      {current.q && <input type="hidden" name="q" value={current.q} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="label">Category</span>
          <select name="category" defaultValue={current.category ?? ''} className={selectCls}>
            <option value="">All</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} ({c.count})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Brand</span>
          <select name="brand" defaultValue={current.brand ?? ''} className={selectCls}>
            <option value="">All</option>
            {BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Sort by</span>
          <select name="sort" defaultValue={current.sort ?? 'featured'} className={selectCls}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="discount">Biggest Discount</option>
            <option value="name">Name A→Z</option>
          </select>
        </label>
        <label className="block">
          <span className="label">Availability</span>
          <select name="availability" defaultValue={current.availability ?? ''} className={selectCls}>
            <option value="">All</option>
            <option value="InStock">In Stock</option>
            <option value="OutOfStock">Out of Stock</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="block w-40">
          <span className="label">Min ₨</span>
          <input
            type="number"
            name="min"
            min={0}
            max={bounds.max}
            placeholder={String(bounds.min)}
            defaultValue={current.min ?? ''}
            inputMode="numeric"
            className={selectCls}
          />
        </label>
        <label className="block w-40">
          <span className="label">Max ₨</span>
          <input
            type="number"
            name="max"
            min={0}
            max={bounds.max}
            placeholder={String(bounds.max)}
            defaultValue={current.max ?? ''}
            inputMode="numeric"
            className={selectCls}
          />
        </label>
        <button type="submit" className="btn-primary">Apply filters</button>
        <a href="/products" className="btn-secondary">Reset</a>
      </div>
    </form>
  );
}
