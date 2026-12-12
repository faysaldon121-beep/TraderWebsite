'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const LINKS = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/orders', label: 'Orders', icon: '📦' },
  { href: '/admin/products', label: 'Products', icon: '🏷️' },
  { href: '/admin/messages', label: 'Messages', icon: '💬' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  const base =
    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition';

  return (
    <nav className="flex flex-1 flex-row flex-wrap gap-1.5 lg:mt-4 lg:flex-col" aria-label="Admin navigation">
      {LINKS.map((l) => {
        const active = l.href === '/admin' ? pathname === '/admin' : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`${base} ${active ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
          >
            <span aria-hidden>{l.icon}</span> {l.label}
          </Link>
        );
      })}
      <div className="hidden border-t border-white/10 lg:my-2 lg:block" />
      <Link href="/" target="_blank" className={`${base} text-slate-300 hover:bg-white/5 hover:text-white`}>
        <span aria-hidden>🏬</span> View Store ↗
      </Link>
      <button
        type="button"
        onClick={logout}
        className={`${base} text-red-300 transition hover:bg-red-500/10 hover:text-red-200`}
      >
        <span aria-hidden>🚪</span> Logout
      </button>
    </nav>
  );
}
