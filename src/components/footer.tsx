import Link from 'next/link';
import Image from 'next/image';
import { BUSINESS, SITE_PAGES } from '@/lib/content';
import { CATEGORIES_CLIENT } from './categories-client';

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-950 text-slate-300">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg">
              <Image src="/branding/logo.png" alt="" width={52} height={52} />
            </span>
            <h3 className="text-lg font-bold text-white">{BUSINESS.name}</h3>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">{BUSINESS.footerTagline}</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li><a href={BUSINESS.phoneHref} className="transition hover:text-white">📞 {BUSINESS.phone}</a></li>
            <li><a href={`mailto:${BUSINESS.email}`} className="break-all transition hover:text-white">✉️ {BUSINESS.email}</a></li>
            <li><span>📍 {BUSINESS.city}, {BUSINESS.country}</span></li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {[
              ['Facebook', BUSINESS.socials.facebook],
              ['Instagram', BUSINESS.socials.instagram],
              ['TikTok', BUSINESS.socials.tiktok],
              ['YouTube', BUSINESS.socials.youtube],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-blue-600 hover:text-white hover:ring-blue-600"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="text-slate-400 transition hover:text-white">Home</Link></li>
            <li><Link href="/products" className="text-slate-400 transition hover:text-white">All Products</Link></li>
            <li><Link href="/about" className="text-slate-400 transition hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="text-slate-400 transition hover:text-white">Contact</Link></li>
            <li><Link href="/cart" className="text-slate-400 transition hover:text-white">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES_CLIENT.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`} className="text-slate-400 transition hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Contact Us</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>📍 {BUSINESS.city}, {BUSINESS.country}</li>
            <li><a href={BUSINESS.phoneHref} className="transition hover:text-white">{BUSINESS.phone}</a></li>
            <li><a href={`mailto:${BUSINESS.email}`} className="break-all transition hover:text-white">{BUSINESS.email}</a></li>
          </ul>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-wider text-white">Payment Methods</h3>
          <div className="mt-3 flex gap-2">
            {BUSINESS.paymentMethods.map((m) => (
              <span
                key={m}
                className="rounded-lg bg-white/5 px-3.5 py-1.5 text-xs font-bold text-slate-200 ring-1 ring-white/10"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x flex flex-wrap gap-6 pb-5 text-sm font-semibold text-slate-400">
        <span>Delivery across Pakistan</span>
        <span>Warranty details on each item</span>
        <span>Free delivery over ₨ {BUSINESS.freeShippingOver.toLocaleString('en-US')}</span>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</span>
          <span className="flex gap-5">
            <Link href="/policies/privacy" className="transition hover:text-white">Privacy Policy</Link>
            <Link href="/policies/terms" className="transition hover:text-white">Terms &amp; Conditions</Link>
            <Link href="/policies/returns" className="transition hover:text-white">Return Policy</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
