import { redirect } from 'next/navigation';
import Image from 'next/image';
import type { Metadata } from 'next';
import { getSession } from '@/lib/admin-auth';
import { BUSINESS } from '@/lib/content';
import LoginForm from './login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect('/admin');

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-2xl">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-1 shadow-lg ring-1 ring-slate-100">
          <Image src="/branding/logo.png" alt="" width={72} height={72} />
        </span>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900">Admin Panel</h1>
        <p className="mt-1 text-sm text-slate-500">{BUSINESS.name} — store management</p>
        <LoginForm />
      </div>
    </div>
  );
}
