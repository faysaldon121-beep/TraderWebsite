import Link from 'next/link';
import { allProducts } from '@/lib/products';
import { listOrders } from '@/lib/orders';
import { listMessages } from '@/lib/messages';
import { formatPkr } from '@/lib/format';

export const dynamic = 'force-dynamic';

const STATUS_CLASS: Record<string, string> = {
  pending: 'chip-pending',
  confirmed: 'chip-confirmed',
  delivered: 'chip-delivered',
  cancelled: 'chip-cancelled',
};

export default async function AdminDashboard() {
  const [orders, messages, products] = await Promise.all([listOrders(), listMessages(), Promise.resolve(allProducts())]);

  const revenue = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => o.status === 'pending').length;
  const outOfStock = products.filter((p) => p.availability === 'OutOfStock');
  const lowStock = products.filter((p) => p.availability === 'InStock' && typeof p.stockQty === 'number' && p.stockQty <= 5);
  const edited = products.filter((p) => p._overridden);
  const alerts = [...outOfStock, ...lowStock].slice(0, 8);
  const alertsMore = outOfStock.length + lowStock.length - alerts.length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard</h1>
        <span className="text-sm text-slate-500">Live store overview</span>
      </header>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {[
          [formatPkr(revenue), `Revenue (${orders.filter((o) => o.status !== 'cancelled').length} orders)`],
          [String(pending), 'Pending orders'],
          [String(products.length), `Products (${edited.length} edited)`],
          [String(outOfStock.length), 'Out of stock'],
          [String(messages.length), 'Messages'],
        ].map(([v, l]) => (
          <div key={l} className="card p-5">
            <b className="block text-2xl font-extrabold tracking-tight text-slate-900">{v}</b>
            <span className="mt-1 block text-xs font-medium text-slate-500">{l}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr] xl:items-start">
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm font-bold text-blue-600 hover:text-blue-700">All orders →</Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet. Orders placed on the storefront appear here instantly.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-2 pr-3">Order</th>
                  <th className="pb-2 pr-3">Customer</th>
                  <th className="pb-2 pr-3">Total</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.number} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-3">
                      <span className="font-mono text-xs font-bold text-slate-900">{o.number}</span>
                      <span className="block text-[11px] text-slate-400">{new Date(o.createdAt).toLocaleString('en-PK')}</span>
                    </td>
                    <td className="py-3 pr-3">
                      {o.customer.name}
                      <span className="block text-[11px] text-slate-400">{o.customer.city}</span>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{formatPkr(o.total)}</td>
                    <td className="py-3"><span className={`status-chip ${STATUS_CLASS[o.status]}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Stock Alerts</h2>
            <Link href="/admin/products" className="text-sm font-bold text-blue-600 hover:text-blue-700">Manage →</Link>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-slate-500">All products are comfortably in stock ✅</p>
          ) : (
            <>
              <ul className="space-y-3">
                {alerts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/admin/products/${p.id}`} className="line-clamp-1 font-semibold text-slate-800 hover:text-blue-600">
                      {p.name}
                    </Link>
                    <span className={`status-chip shrink-0 ${p.availability === 'OutOfStock' ? 'chip-cancelled' : 'chip-pending'}`}>
                      {p.availability === 'OutOfStock' ? 'out of stock' : `${p.stockQty} left`}
                    </span>
                  </li>
                ))}
              </ul>
              {alertsMore > 0 && (
                <p className="mt-4 text-xs text-slate-400">
                  + {alertsMore} more low-stock items — <Link href="/admin/products" className="font-bold text-blue-600">see all products</Link>
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <section className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Recent Messages</h2>
          <Link href="/admin/messages" className="text-sm font-bold text-blue-600 hover:text-blue-700">Inbox →</Link>
        </div>
        {messages.length === 0 ? (
          <p className="text-sm text-slate-500">No messages yet. Contact-form submissions land here.</p>
        ) : (
          <ul className="divide-y divide-dashed divide-slate-100">
            {messages.slice(0, 4).map((m) => (
              <li key={m.id} className="pb-3 pt-3 text-sm first:pt-0 last:pb-0">
                <b className="text-slate-900">{m.name}</b>
                <span className="text-slate-400"> · {m.phone} · {new Date(m.receivedAt).toLocaleString('en-PK')}</span>
                <p className="mt-1 text-slate-600">
                  {m.message.slice(0, 140)}{m.message.length > 140 ? '…' : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
