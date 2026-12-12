import productsJson from '@/data/products.json';
import { getOverride } from './overrides';
import type { CatalogItem, CategoryInfo, Product, ProductQuery, SearchResult } from './types';

/**
 * Server-side product data access.
 * The full catalogue is imported at build time — zero DB round-trips,
 * all 105 products indexed in memory for O(1) lookups.
 * Admin edits (price/stock/availability/description) are runtime overrides
 * applied on top of the base catalogue.
 */
export const PRODUCTS = productsJson as Product[];

const bySlug = new Map<string, Product>(PRODUCTS.map((p) => [p.slug, p]));
const byId = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));

/** Apply admin override (if any) on top of the base catalogue record. */
export function live(p: Product): Product {
  const o = getOverride(p.id);
  if (!o) return p;
  const price = o.price ?? p.price;
  const oldPrice = o.oldPrice !== undefined ? o.oldPrice : p.oldPrice;
  const edited = o.price !== undefined || o.oldPrice !== undefined;
  const discount = edited
    ? oldPrice && oldPrice > price
      ? Math.round((1 - price / oldPrice) * 100)
      : null
    : p.discount;
  return {
    ...p,
    price,
    oldPrice,
    discount,
    stockQty: o.stockQty !== undefined ? o.stockQty : p.stockQty,
    availability: o.availability ?? p.availability,
    description: o.description !== undefined ? o.description : p.description,
    _overridden: true,
    _overrideUpdatedAt: o.updatedAt,
  };
}

export function getBaseProductById(id: string): Product | undefined {
  return byId.get(id);
}

export function toCard(p: Product): CatalogItem {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category,
    categorySlug: p.categorySlug,
    price: p.price,
    oldPrice: p.oldPrice,
    discount: p.discount,
    availability: p.availability,
    stockQty: p.stockQty,
    image: p.images[0] ?? '',
    warranty: p.warranty,
    condition: p.condition,
    reviews: p.reviews,
  };
}

export function getProductBySlug(slug: string): Product | undefined {
  const p = bySlug.get(slug);
  return p ? live(p) : undefined;
}

export function getProductById(id: string): Product | undefined {
  const p = byId.get(id);
  return p ? live(p) : undefined;
}

/** Full live catalogue (base + admin overrides) — admin/dashboard use. */
export function allProducts(): Product[] {
  return PRODUCTS.map(live);
}

export const CATEGORIES: CategoryInfo[] = (() => {
  const map = new Map<string, { count: number; min: number; max: number }>();
  for (const p of PRODUCTS) {
    const e = map.get(p.categorySlug) ?? { count: 0, min: Infinity, max: 0 };
    e.count += 1;
    e.min = Math.min(e.min, p.price);
    e.max = Math.max(e.max, p.price);
    map.set(p.categorySlug, e);
  }
  return [...map.entries()].map(([slug, e]) => ({
    slug,
    name: PRODUCTS.find((p) => p.categorySlug === slug)!.category,
    count: e.count,
    minPrice: e.min,
    maxPrice: e.max,
  })).sort((a, b) => b.count - a.count);
})();

export const BRANDS = [...new Set(PRODUCTS.map((p) => p.brand))].sort();

export function searchProducts(query: ProductQuery): SearchResult {
  const perPage = Math.min(Math.max(query.perPage ?? 24, 1), 48);
  const q = (query.q ?? '').trim().toLowerCase();
  const brand = query.brand?.trim().toLowerCase();
  const availability = query.availability;

  let items = PRODUCTS.map(live);
  if (query.category) items = items.filter((p) => p.categorySlug === query.category);
  if (brand) items = items.filter((p) => p.brand.toLowerCase() === brand);
  if (availability) items = items.filter((p) => p.availability === availability);
  if (typeof query.min === 'number') items = items.filter((p) => p.price >= query.min!);
  if (typeof query.max === 'number') items = items.filter((p) => p.price <= query.max!);
  if (q) {
    const terms = q.split(/\s+/).slice(0, 6);
    items = items.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.category} ${p.description ?? ''}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }

  const sort = query.sort ?? 'featured';
  const sorted = [...items];
  switch (sort) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'discount':
      sorted.sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0));
      break;
    default:
      // featured: in stock first, then biggest discount
      sorted.sort(
        (a, b) =>
          Number(b.availability === 'InStock') - Number(a.availability === 'InStock') ||
          (b.discount ?? 0) - (a.discount ?? 0),
      );
  }

  const total = sorted.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(query.page ?? 1, 1), pages);
  const slice = sorted.slice((page - 1) * perPage, page * perPage);

  return { items: slice.map(toCard), total, page, pages };
}

export function featuredProducts(limit = 8): CatalogItem[] {
  return PRODUCTS.map(live)
    .filter((p) => p.availability === 'InStock' && p.discount)
    .sort((a, b) => (b.discount ?? 0) - (a.discount ?? 0))
    .slice(0, limit)
    .map(toCard);
}

/** Newest products by sitemap lastmod (mirrors the original site's "New Arrivals"). */
export function newArrivals(limit = 8): CatalogItem[] {
  return PRODUCTS.map(live)
    .filter((p) => p.availability === 'InStock' && p.lastmod)
    .sort((a, b) => (b.lastmod ?? '').localeCompare(a.lastmod ?? ''))
    .slice(0, limit)
    .map(toCard);
}

export function popularProducts(limit = 12): CatalogItem[] {
  return PRODUCTS.map(live)
    .filter((p) => p.availability === 'InStock')
    .sort((a, b) => (b.reviews ?? 0) - (a.reviews ?? 0))
    .slice(0, limit)
    .map(toCard);
}

export function relatedProducts(p: Product, limit = 4): CatalogItem[] {
  return PRODUCTS.map(live).filter(
    (x) => x.categorySlug === p.categorySlug && x.id !== p.id && x.availability === 'InStock',
  )
    .slice(0, limit)
    .map(toCard);
}

export function priceBounds(): { min: number; max: number } {
  const prices = PRODUCTS.map((p) => p.price);
  return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
}

export const SITE_STATS = {
  total: PRODUCTS.length,
  inStock: PRODUCTS.filter((p) => p.availability === 'InStock').length,
  brands: BRANDS.length,
  minPrice: Math.min(...PRODUCTS.map((p) => p.price)),
  maxPrice: Math.max(...PRODUCTS.map((p) => p.price)),
};
