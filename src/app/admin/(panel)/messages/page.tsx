import { listMessages } from '@/lib/messages';
import MessageCard from './message-card';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const messages = await listMessages();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Messages</h1>
        <span className="text-sm text-slate-500">
          {messages.length} contact-form submission{messages.length === 1 ? '' : 's'}
        </span>
      </header>

      {messages.length === 0 ? (
        <div className="card p-8 text-sm text-slate-500">
          Inbox is empty. Messages from the contact page appear here.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {messages.map((m) => (
            <MessageCard
              key={m.id}
              message={{
                id: m.id,
                name: m.name,
                phone: m.phone,
                email: m.email,
                message: m.message,
                receivedAt: m.receivedAt,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
