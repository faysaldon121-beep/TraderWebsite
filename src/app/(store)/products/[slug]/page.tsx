import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Gallery from '@/components/gallery';
import AddToCart from '@/components/add-to-cart';
import ProductCard from '@/components/product-card';
import { PRODUCTS, getProductBySlug, relatedProducts, toCard } from '@/lib/products';
import { formatPkr } from '@/lib/format';

export const revalidate = 300;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return { title: 'Product not found' };
  return {
    title: p.name,
    description: `${p.name} at ${formatPkr(p.price)} from Al Masoom Trader. Check availability and specifications, or ask us if you need help checking compatibility.`,
    openGraph: { images: p.images[0] ? [p.images[0]] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) notFound();

  const related = relatedProducts(p, 5);
  const card = toCard(p);
  const out = p.availability !== 'InStock';

  return (
    <div className="container-x py-8">
      <nav className="text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/products" className="hover:text-blue-600">Shop</Link>
        <span className="mx-1.5">/</span>
        <Link href={`/categories/${p.categorySlug}`} className="hover:text-blue-600">{p.category}</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-700">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <Gallery images={p.images} name={p.name} />

        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
            {p.brand} · {p.category}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{p.name}</h1>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-4xl font-extrabold tracking-tight text-slate-900">{formatPkr(p.price)}</span>
            {p.oldPrice ? <s className="text-xl text-slate-400">{formatPkr(p.oldPrice)}</s> : null}
            {p.discount ? (
              <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-bold text-red-600 ring-1 ring-red-200">
                Save {p.discount}%
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {out ? (
              <span className="status-chip chip-cancelled">Out of Stock</span>
            ) : (
              <span className="status-chip chip-delivered">
                ✔ In Stock{typeof p.stockQty === 'number' ? ` (${p.stockQty} available)` : ''}
              </span>
            )}
            {p.condition && <span className="status-chip border-slate-200 bg-slate-50 text-slate-600">Condition: {p.condition}</span>}
            {p.warranty && <span className="status-chip chip-pending">🛡 {p.warranty}</span>}
            {p.reviews ? <span className="status-chip border-slate-200 bg-slate-50 text-slate-600">★ {p.reviews} reviews</span> : null}
          </div>

          <div className="mt-7">
            <AddToCart product={card} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Not sure it&apos;ll fit? Send us your PC or motherboard model and we&apos;ll help check the listing.
          </p>

          {p.recovered && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              This listing has limited specs. Message us and we&apos;ll check what details we can find.
            </div>
          )}

          <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="font-semibold text-slate-500">Brand</dt>
            <dd>{p.brand}</dd>
            <dt className="font-semibold text-slate-500">Category</dt>
            <dd>{p.category}</dd>
            {p.stockQty !== null && (
              <>
                <dt className="font-semibold text-slate-500">Stock</dt>
                <dd>{p.stockQty} units</dd>
              </>
            )}
          </dl>
        </div>
      </div>

      {p.description && (
        <details className="card mt-10 p-6 sm:p-8">
          <summary className="cursor-pointer text-lg font-extrabold text-slate-900">More product information</summary>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">{p.description}</p>
        </details>
      )}

      {p.specs.length > 0 && (
        <section className="card mt-6 p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-slate-900">Specifications</h2>
          <table className="mt-4 w-full text-sm">
            <tbody>
              {p.specs.map((s, i) => (
                <tr key={`${s.label}-${i}`} className="border-b border-slate-100 last:border-0">
                  <td className="w-[38%] py-2.5 pr-4 font-semibold text-slate-500">{s.label}</td>
                  <td className="py-2.5 text-slate-800">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-slate-900">Related Products</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
