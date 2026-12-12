'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Props {
  message: {
    id: string;
    name: string;
    phone: string;
    email?: string;
    message: string;
    receivedAt: string;
  };
}

export default function MessageCard({ message }: Props) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [gone, setGone] = useState(false);

  async function onDelete() {
    if (!window.confirm('Delete this message permanently?')) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/messages/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: message.id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setGone(true);
        router.refresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  if (gone) return null;

  return (
    <div className="card flex flex-col gap-2.5 p-5">
      <div className="flex items-baseline justify-between gap-3">
        <b className="text-sm font-bold text-slate-900">{message.name}</b>
        <span className="text-xs text-slate-400">{new Date(message.receivedAt).toLocaleString('en-PK')}</span>
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <a href={`tel:${message.phone}`} className="font-semibold text-blue-600">📞 {message.phone}</a>
        {message.email && <a href={`mailto:${message.email}`} className="break-all font-semibold text-blue-600">✉️ {message.email}</a>}
      </div>
      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{message.message}</p>
      <button type="button" className="btn-secondary btn-xs w-fit" onClick={onDelete} disabled={deleting}>
        {deleting ? 'Deleting…' : 'Delete'}
      </button>
    </div>
  );
}
