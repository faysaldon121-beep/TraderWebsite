import type { Metadata } from 'next';
import { BUSINESS, SITE_PAGES, toParagraphs } from '@/lib/content';

export const metadata: Metadata = {
  title: 'About Al Masoom Trader',
  description: `A computer parts shop in ${BUSINESS.city}, delivering across ${BUSINESS.country}.`,
};

export default function AboutPage() {
  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold text-blue-700">Based in {BUSINESS.city}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">A little about us</h1>
        <div className="card mt-6 p-8 sm:p-10">
          <div className="space-y-4 text-[15px] leading-relaxed text-slate-600">
            {toParagraphs(SITE_PAGES.about).map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <p className="mt-6 border-t border-slate-100 pt-5 text-sm text-slate-500">
            {BUSINESS.city}, {BUSINESS.country} · {BUSINESS.phone} · {BUSINESS.email}
          </p>
        </div>
      </div>
    </div>
  );
}
