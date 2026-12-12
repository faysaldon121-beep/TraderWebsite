import { redirect } from 'next/navigation';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getSession } from '@/lib/admin-auth';
import AdminNav from '@/components/admin/admin-nav';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

/**
 * Guarded admin shell — verifies the HMAC session server-side on every render.
 * All /admin/* pages (except /admin/login) render inside this layout.
 */
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  return (
    <div className="flex min-h-screen flex-col bg-slate-100 lg:flex-row">
      <aside className="flex w-full flex-row flex-wrap items-center gap-3 bg-slate-950 p-4 text-slate-300 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:items-stretch lg:p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1 shadow-md">
            <Image src="/branding/logo.png" alt="" width={34} height={34} />
          </span>
          <div>
            <b className="block text-sm font-bold text-white">Al Masoom</b>
            <span className="block text-[11px] text-slate-400">Admin Panel</span>
          </div>
        </div>
        <AdminNav />
        <div className="hidden border-t border-white/10 pt-3 lg:block">
          <span className="text-xs text-slate-400">
            Signed in as <b className="text-white">{session.u}</b>
          </span>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
