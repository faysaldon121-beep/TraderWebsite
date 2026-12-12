'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const STATUSES = ['pending', 'confirmed', 'delivered', 'cancelled'] as const;

export default function OrderStatusControl({
  number,
  status,
}: {
  number: string;
  status: (typeof STATUSES)[number];
}) {
  const router = useRouter();
  const [value, setValue] = useState<string>(status);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(next: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/orders/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number, status: next }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        router.refresh();
      } else {
        setError(data.error || 'Failed');
        setValue(status);
      }
    } catch {
      setError('Network error');
      setValue(status);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <select
        value={value}
        disabled={busy}
        onChange={(e) => {
          setValue(e.target.value);
          void save(e.target.value);
        }}
        aria-label={`Status for ${number}`}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      {saved && <span className="font-extrabold text-emerald-600">✓</span>}
      {error && <span className="font-extrabold text-red-600" title={error}>⚠</span>}
    </span>
  );
}
