export interface Spec {
  label: string;
  value: string;
}

/** Full product record (server-side, from src/data/products.json) */
export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  price: number;
  oldPrice: number | null;
  discount: number | null;
  availability: 'InStock' | 'OutOfStock';
  stockQty: number | null;
  warranty: string | null;
  condition: string | null;
  reviews: number | null;
  images: string[];
  description: string | null;
  specs: Spec[];
  sourceUrl: string;
  recovered: boolean;
  lastmod?: string;
  /** Admin runtime-override metadata (set by live(); not part of scraped data) */
  _overridden?: boolean;
  _overrideUpdatedAt?: string;
}

/** Lightweight product card (safe to ship to the client) */
export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  price: number;
  oldPrice: number | null;
  discount: number | null;
  availability: 'InStock' | 'OutOfStock';
  stockQty: number | null;
  image: string;
  warranty: string | null;
  condition: string | null;
  reviews: number | null;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  count: number;
  minPrice: number;
  maxPrice: number;
}

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string;
  min?: number;
  max?: number;
  availability?: 'InStock' | 'OutOfStock';
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'name' | 'discount';
  page?: number;
  perPage?: number;
}

export interface SearchResult {
  items: CatalogItem[];
  total: number;
  page: number;
  pages: number;
}

export interface OrderItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  qty: number;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  notes?: string;
}

export interface OrderRecord {
  number: string;
  createdAt: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  customer: OrderCustomer;
  mac: string; // HMAC-SHA256 integrity tag
}

export type PublicOrder = Omit<OrderRecord, 'customer' | 'mac'> & {
  customer: { name: string; phoneMasked: string; city: string };
};
