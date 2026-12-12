'use client';

import { useState } from 'react';

export default function ContactForm() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<string | null>(null);

  const FIELD_ID: Record<string, string> = {
    name: 'ct-name',
    phone: 'ct-phone',
    email: 'ct-email',
    message: 'ct-message',
  };

  function set(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setFieldErr(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('busy');
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, email: form.email || undefined }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus('sent');
        setForm({ name: '', phone: '', email: '', message: '' });
      } else {
        setStatus('error');
        setError(data.error || 'Message could not be sent.');
        const inputId = FIELD_ID[data.field as string] ?? null;
        setFieldErr(inputId);
        if (inputId) document.getElementById(inputId)?.focus();
      }
    } catch {
      setStatus('error');
      setError('Network error — please try again.');
    }
  }

  if (status === 'sent') {
    return (
      <div className="card p-6">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-semibold text-emerald-700">
          Thanks for getting in touch. We&apos;ll reply as soon as we can.
        </div>
        <button type="button" className="btn-secondary mt-4" onClick={() => setStatus('idle')}>
Send another message
        </button>
      </div>
    );
  }

  const inputCls = (id: string) => `input ${fieldErr === id ? 'border-red-400 ring-2 ring-red-100' : ''}`;

  return (
    <form className="card p-6 sm:p-8" onSubmit={onSubmit}>
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm font-semibold text-red-700" role="alert">
          ⚠ {error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="ct-name">Name *</label>
          <input id="ct-name" className={inputCls('ct-name')} value={form.name} onChange={(e) => set('name', e.target.value)} required minLength={2} maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="ct-phone">Phone *</label>
          <input id="ct-phone" type="tel" className={inputCls('ct-phone')} value={form.phone} onChange={(e) => set('phone', e.target.value)} required />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ct-email">Email (optional)</label>
          <input id="ct-email" type="email" className={inputCls('ct-email')} value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="ct-message">Message *</label>
          <textarea
            id="ct-message"
            className={`${inputCls('ct-message')} min-h-[110px] resize-y`}
            value={form.message}
            onChange={(e) => set('message', e.target.value)}
            required
            minLength={5}
            maxLength={1000}
            placeholder="Ask about products, availability, or an order…"
          />
        </div>
      </div>
      <button className="btn-primary mt-5 px-8" type="submit" disabled={status === 'busy'}>
        {status === 'busy' ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
