import Link from 'next/link';
import ProductCard from '@/components/product-card';
import { CATEGORIES, SITE_STATS, featuredProducts, newArrivals } from '@/lib/products';
import { BUSINESS } from '@/lib/content';
import { formatPkr, whatsappLink } from '@/lib/format';

export const revalidate = 300;

export default function HomePage() {
  const featured = featuredProducts(10);
  const arrivals = newArrivals(10);

  return (
    <>
      {/* A clear, practical introduction to the shop. */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 top-10 h-40 w-40 rounded-full bg-amber-400/10 blur-2xl" />
        <div className="container-x relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-blue-200 ring-1 ring-white/15">
              Free delivery on orders over {formatPkr(BUSINESS.freeShippingOver)}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              Find the right parts for your next build.
              <span className="mt-3 block bg-gradient-to-r from-blue-400 to-sky-300 bg-clip-text text-lg font-bold text-transparent sm:text-xl">
                Graphics cards, processors, motherboards and more—delivered across Pakistan.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-300">
              <span className="block font-semibold text-white">{BUSINESS.tagline}</span>
              <span className="mt-1 block">Building from scratch or upgrading an older PC? Browse the catalogue, or message us if you want a hand choosing parts.</span>
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary px-8 py-3 text-base shadow-lg shadow-blue-600/30">
                Browse parts
              </Link>
              <a
                href={whatsappLink('Assalam-o-Alaikum! I have a question about a PC part.')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost-dark px-8 py-3 text-base"
              >
                Ask us on WhatsApp
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4" aria-label="Store statistics">
            {[
              [String(SITE_STATS.total), 'Products'],
              [String(SITE_STATS.inStock), 'In Stock'],
              [String(SITE_STATS.brands), 'Brands'],
              [formatPkr(SITE_STATS.minPrice), 'From'],
            ].map(([v, l]) => (
              <div
                key={l}
                className="rounded-2xl bg-white/10 px-4 py-5 text-center ring-1 ring-white/15 backdrop-blur transition hover:bg-white/15"
              >
                <b className="block text-2xl font-extrabold tracking-tight">{v}</b>
                <span className="mt-1 block text-[11px] font-medium uppercase tracking-wide text-slate-300">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-x">
        {/* The useful details, up front. */}
        <div className="relative z-10 -mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['↗', 'Delivery across Pakistan', 'Sent from Faisalabad'],
            ['✓', 'Warranty varies by item', 'Check each product listing'],
            ['₨', 'Cash on delivery', 'Available on eligible orders'],
            ['?', 'Need a hand?', 'Ask us before you order'],
          ].map(([icon, title, sub]) => (
            <div
              key={title}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">{icon}</span>
              <div className="min-w-0">
                <b className="block truncate text-sm font-bold text-slate-900">{title}</b>
                <span className="block truncate text-xs text-slate-500">{sub}</span>
              </div>
            </div>
          ))}
        </div>

        <section className="mt-16" aria-labelledby="feat-h">
          <div className="mb-5 flex items-center justify-between">
            <h2 id="feat-h" className="text-2xl font-extrabold tracking-tight text-slate-900">Deals worth a look</h2>
            <Link href="/products?sort=discount" className="text-sm font-bold text-blue-600 hover:text-blue-700">
              See all deals →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {featured.map((p, i) => (
              <ProductCard key={p.id} p={p} priority={i < 5} />
            ))}
          </div>
        </section>

        <section className="mt-16" aria-labelledby="cats-h">
          <div className="mb-5 flex items-center justify-between">
            <h2 id="cats-h" className="text-2xl font-extrabold tracking-tight text-slate-900">Shop by category</h2>
            <Link href="/products" className="text-sm font-bold text-blue-600 hover:text-blue-700">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="group flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <b className="text-sm font-bold text-slate-900 group-hover:text-blue-600">{c.name}</b>
                <span className="w-fit rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-600">
                  {c.count} products
                </span>
                <span className="text-[11px] text-slate-500">
                  {formatPkr(c.minPrice)} – {formatPkr(c.maxPrice)}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-16" aria-labelledby="new-h">
          <div className="mb-5 flex items-center justify-between">
            <h2 id="new-h" className="text-2xl font-extrabold tracking-tight text-slate-900">Recently added</h2>
            <Link href="/products" className="text-sm font-bold text-blue-600 hover:text-blue-700">
              Browse all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {arrivals.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </section>

        {/* Offer a real way to get help choosing. */}
        <section className="mt-16" aria-labelledby="help-h">
          <div className="relative overflow-hidden rounded-3xl bg-slate-950 p-8 text-white sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-600/25 blur-3xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-8">
              <div className="max-w-xl">
                <h2 id="help-h" className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Not sure what fits?
                </h2>
                <p className="mt-3 leading-relaxed text-slate-400">
                  Tell us what you&apos;re building and your budget. We&apos;ll help you check the options before you order.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappLink('Assalam-o-Alaikum! I need a little help choosing parts for my PC.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-whatsapp px-6 py-3"
                >
                  Ask us on WhatsApp
                </a>
                <a href={BUSINESS.phoneHref} className="btn-ghost-dark px-6 py-3">
                  Call the shop
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
