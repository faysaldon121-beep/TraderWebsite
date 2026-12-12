import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_PAGES, toParagraphs } from '@/lib/content';

const POLICIES: Record<string, { title: string; key: keyof typeof SITE_PAGES }> = {
  privacy: { title: 'Privacy Policy', key: 'privacy' },
  returns: { title: 'Return & Refund Policy', key: 'returns' },
  terms: { title: 'Terms & Conditions', key: 'terms' },
};

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICIES[slug];
  return { title: policy?.title ?? 'Policy' };
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-3xl">
        <nav className="text-xs text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-blue-600">Home</Link>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-slate-700">{policy.title}</span>
        </nav>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">{policy.title}</h1>
        <div className="card mt-6 p-8 sm:p-10">
          <div className="space-y-4 text-[15px] leading-relaxed text-slate-600">
            {toParagraphs(SITE_PAGES[policy.key]).map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {Object.entries(POLICIES)
            .filter(([s]) => s !== slug)
            .map(([s, p]) => (
              <Link key={s} href={`/policies/${s}`} className="btn-secondary btn-xs">{p.title}</Link>
            ))}
        </div>
      </div>
    </div>
  );
}
