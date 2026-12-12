import { listOrders } from '@/lib/orders';
import { formatPkr } from '@/lib/format';
import OrderStatusControl from './order-status-control';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orders = await listOrders();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Orders</h1>
        <span className="text-sm text-slate-500">{orders.length} total · click a row for details</span>
      </header>

      {orders.length === 0 ? (
        <div className="card p-8 text-sm text-slate-500">No orders yet.</div>
      ) : (
        <div className="card overflow-x-auto p-6">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b-2 border-slate-200 text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="pb-2 pr-3">Order / Date</th>
                <th className="pb-2 pr-3">Customer</th>
                <th className="pb-2 pr-3">Items</th>
                <th className="pb-2 pr-3">Total</th>
                <th className="pb-2 pr-3">Status</th>
                <th className="pb-2">Set Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.number} className="border-b border-slate-100 last:border-0">
                  <td className="py-3.5 pr-3">
                    <details className="order-details">
                      <summary className="cursor-pointer font-mono text-xs font-bold text-blue-600 hover:text-blue-700">
                        {o.number}
                      </summary>
                      <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
                        <b className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Items</b>
                        <ul className="mb-2.5 ml-4 list-disc">
                          {o.items.map((i) => (
                            <li key={i.id}>{i.name} ×{i.qty} — {formatPkr(i.price * i.qty)}</li>
                          ))}
                        </ul>
                        <b className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Delivery</b>
                        <p className="mt-0.5">
                          {o.customer.name} · {o.customer.phone}<br />
                          {o.customer.address}, {o.customer.city}
                          {o.customer.email ? <><br />✉️ {o.customer.email}</> : null}
                          {o.customer.notes ? <><br />📝 {o.customer.notes}</> : null}
                        </p>
                        <span className="mt-1.5 block text-slate-400">
                          Subtotal {formatPkr(o.subtotal)} · Shipping {o.shippingFee === 0 ? 'FREE' : formatPkr(o.shippingFee)}
                        </span>
                      </div>
                    </details>
                    <span className="mt-1.5 block text-[11px] text-slate-400">
                      {new Date(o.createdAt).toLocaleString('en-PK')}
                    </span>
                  </td>
                  <td className="py-3.5 pr-3">
                    {o.customer.name}
                    <span className="block text-[11px] text-slate-400">{o.customer.city}</span>
                  </td>
                  <td className="py-3.5 pr-3">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td className="py-3.5 pr-3 font-extrabold text-slate-900">{formatPkr(o.total)}</td>
                  <td className="py-3.5 pr-3">
                    <span className={`status-chip chip-${o.status}`}>{o.status}</span>
                  </td>
                  <td className="py-3.5">
                    <OrderStatusControl number={o.number} status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
