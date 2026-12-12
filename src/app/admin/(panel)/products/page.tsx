import Link from 'next/link';
import { allProducts } from '@/lib/products';
import { formatPkr } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const products = allProducts();
  const editedCount = products.filter((p) => p._overridden).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Products</h1>
        <span className="text-sm text-slate-500">
          {products.length} total · {editedCount} with admin edits
        </span>
      </header>

      <div className="card overflow-x-auto p-6">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="pb-2 pr-3">ID</th>
              <th className="pb-2 pr-3">Product</th>
              <th className="pb-2 pr-3">Category</th>
              <th className="pb-2 pr-3">Price</th>
              <th className="pb-2 pr-3">Stock</th>
              <th className="pb-2 pr-3">Availability</th>
              <th className="pb-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={`border-b border-slate-100 last:border-0 ${p._overridden ? 'bg-amber-50/60' : ''}`}>
                <td className="py-3 pr-3 font-mono text-xs text-slate-400">{p.id}</td>
                <td className="py-3 pr-3">
                  <Link href={`/admin/products/${p.id}`} className="line-clamp-1 max-w-[280px] font-semibold text-slate-900 hover:text-blue-600">
                    {p.name}
                  </Link>
                  <span className="block text-[11px] text-slate-400">{p.brand}</span>
                </td>
                <td className="py-3 pr-3 text-slate-500">{p.category}</td>
                <td className="py-3 pr-3">
                  <b className="text-slate-900">{formatPkr(p.price)}</b>
                  {p.oldPrice ? <s className="ml-1.5 text-[11px] text-slate-400">{formatPkr(p.oldPrice)}</s> : null}
                </td>
                <td className="py-3 pr-3">{p.stockQty ?? '—'}</td>
                <td className="py-3 pr-3">
                  <span className={`status-chip ${p.availability === 'InStock' ? 'chip-delivered' : 'chip-cancelled'}`}>
                    {p.availability === 'InStock' ? 'in stock' : 'out of stock'}
                  </span>
                </td>
                <td className="py-3 text-right">
                  {p._overridden && (
                    <span className="status-chip chip-pending mr-2" title={p._overrideUpdatedAt}>edited</span>
                  )}
                  <Link href={`/admin/products/${p.id}`} className="btn-secondary btn-xs">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
