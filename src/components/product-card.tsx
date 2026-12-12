import Image from 'next/image';
import Link from 'next/link';
import type { CatalogItem } from '@/lib/types';
import { formatPkr } from '@/lib/format';

export default function ProductCard({ p, priority = false }: { p: CatalogItem; priority?: boolean }) {
  const out = p.availability !== 'InStock';
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl ${
        out ? 'opacity-90' : ''
      }`}
    >
      <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden bg-white p-4" tabIndex={-1} aria-hidden>
        {p.image ? (
          <Image
            src={p.image}
            alt=""
            width={447}
            height={447}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
            priority={priority}
            className={`h-full w-full object-contain transition duration-300 group-hover:scale-105 ${out ? 'grayscale' : ''}`}
          />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl" aria-hidden>📦</span>
        )}
        {p.discount ? <span className="badge-sale">-{p.discount}%</span> : null}
        {out && <span className="badge-out">Out of stock</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 border-t border-slate-100 p-4">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-600">{p.brand}</span>
        <Link
          href={`/products/${p.slug}`}
          className="line-clamp-2 min-h-[2.6em] text-sm font-semibold leading-snug text-slate-900 transition hover:text-blue-600"
        >
          {p.name}
        </Link>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">{formatPkr(p.price)}</span>
          {p.oldPrice ? <s className="text-xs text-slate-400">{formatPkr(p.oldPrice)}</s> : null}
        </div>
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="truncate text-slate-500">{p.warranty ?? ''}</span>
          {typeof p.stockQty === 'number' && p.stockQty <= 5 && p.availability === 'InStock' ? (
            <span className="shrink-0 font-bold text-amber-600">Only {p.stockQty} left</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
