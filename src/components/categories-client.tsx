import catalogLite from '@/data/catalog-lite.json';
import type { CatalogItem } from '@/lib/types';

/**
 * Category counts derived from the shipped lightweight catalog —
 * importable from client components without pulling in the full server dataset.
 */
const items = catalogLite as unknown as CatalogItem[];

const order = ['graphic-cards', 'casing', 'motherboards', 'keyboard-mouse-others', 'supply', 'processors'];

export const CATEGORIES_CLIENT = order
  .map((slug) => {
    const inCat = items.filter((p) => p.categorySlug === slug);
    return {
      slug,
      name: inCat[0]?.category ?? slug,
      count: inCat.length,
    };
  })
  .filter((c) => c.count > 0)
  .sort((a, b) => b.count - a.count);
