import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBaseProductById, getProductById } from '@/lib/products';
import { getOverride } from '@/lib/overrides';
import { formatPkr } from '@/lib/format';
import ProductEditForm from './product-edit-form';

export const dynamic = 'force-dynamic';

export default async function AdminProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const base = getBaseProductById(id);
  if (!base) notFound();
  const product = getProductById(id)!;
  const override = getOverride(id);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <nav className="text-xs text-slate-500">
        <Link href="/admin/products" className="hover:text-blue-600">Products</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-700">{product.name}</span>
      </nav>
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{product.name}</h1>
        <span className="text-sm text-slate-500">
          {product.brand} · {product.category} · {product.id}
        </span>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr] xl:items-start">
        <div className="card p-6 sm:p-8">
          <ProductEditForm
            id={product.id}
            initial={{
              price: product.price,
              oldPrice: product.oldPrice,
              stockQty: product.stockQty,
              availability: product.availability,
              description: product.description ?? '',
            }}
            hasOverride={Boolean(override)}
            overrideUpdatedAt={override?.updatedAt}
          />
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="text-base font-extrabold text-slate-900">Original (scraped) values</h2>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {[
                  ['Price', formatPkr(base.price)],
                  ['Old price', base.oldPrice ? formatPkr(base.oldPrice) : '—'],
                  ['Stock', base.stockQty ?? '—'],
                  ['Availability', base.availability],
                  ['Description', base.description ? `${base.description.slice(0, 90)}…` : '—'],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-slate-100 last:border-0">
                    <td className="py-2 pr-3 font-semibold text-slate-400">{k}</td>
                    <td className="py-2 text-slate-800">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-slate-400">
              Edits are stored as runtime overrides and go live on the storefront instantly. Reset restores these values.
            </p>
          </div>
          <Link href={`/products/${product.slug}`} target="_blank" className="btn-secondary w-full">
            View on store ↗
          </Link>
        </div>
      </div>
    </div>
  );
}
