import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductCard from '@/components/product-card';
import { CATEGORIES, searchProducts } from '@/lib/products';
import { formatPkr } from '@/lib/format';

export const revalidate = 300;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) return { title: 'Category not found' };
  return { title: cat.name, description: `${cat.name} — ${cat.count} products at Al Masoom Trader.` };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = CATEGORIES.find((c) => c.slug === slug);
  if (!cat) notFound();

  const result = searchProducts({ category: slug, sort: 'featured', perPage: 48 });

  return (
    <div className="container-x py-8">
      <nav className="text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-600">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/products" className="hover:text-blue-600">Shop</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-700">{cat.name}</span>
      </nav>
      <div className="mt-3 mb-8 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{cat.name}</h1>
        <span className="text-sm text-slate-500">
          {cat.count} products · {formatPkr(cat.minPrice)} – {formatPkr(cat.maxPrice)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {result.items.map((p, i) => (
          <ProductCard key={p.id} p={p} priority={i < 4} />
        ))}
      </div>
      <p className="mt-10 text-center">
        <Link href={`/products?category=${cat.slug}&sort=price-asc`} className="btn-secondary">
          Filter &amp; sort this category →
        </Link>
      </p>
    </div>
  );
}
