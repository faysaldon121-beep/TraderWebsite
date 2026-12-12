import type { Metadata } from 'next';
import ContactForm from './contact-form';
import { BUSINESS } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Talk to us',
  description: `Questions about PC parts or an order? Contact ${BUSINESS.name} in ${BUSINESS.city}.`,
};

export default function ContactPage() {
  return (
    <div className="container-x py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Talk to us</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
          Questions about a part, compatibility, or an order? Call or WhatsApp us, or leave a message below.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            ['📞', 'Phone / WhatsApp', <a href={BUSINESS.phoneHref} className="font-semibold text-blue-600" key="p">{BUSINESS.phone}</a>],
            ['✉️', 'Email', <a href={`mailto:${BUSINESS.email}`} className="break-all font-semibold text-blue-600" key="e">{BUSINESS.email}</a>],
            ['📍', 'Store', <span key="s">{BUSINESS.city}, {BUSINESS.country}</span>],
            ['↗', 'Quickest way to reach us', <span key="r">WhatsApp is usually fastest</span>],
          ].map(([icon, title, node]) => (
            <div key={String(title)} className="card flex items-start gap-3.5 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">{icon as string}</span>
              <div>
                <b className="block text-sm font-bold text-slate-900">{title as string}</b>
                <span className="text-sm text-slate-600">{node}</span>
              </div>
            </div>
          ))}
        </div>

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
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-500 hover:text-blue-600"
            >
              {label}
            </a>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-extrabold text-slate-900">Or leave us a message</h2>
        <div className="mt-4">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
