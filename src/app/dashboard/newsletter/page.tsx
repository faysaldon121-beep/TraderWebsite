import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { newsletters, subscribers } from "@/lib/db";
import { isNewsletterAdmin } from "@/lib/newsletter";
import { listOutbox } from "@/lib/outbox";
import NewsletterComposer from "@/components/dashboard/newsletter-composer";
import { ArrowLeft, Download, FileText } from "lucide-react";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function NewsletterAdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/signin?next=/dashboard/newsletter");

  if (!isNewsletterAdmin(user)) {
    return (
      <div className="container-x max-w-2xl py-16">
        <p className="eyebrow">Newsletter</p>
        <h1 className="mt-3">This is not your list</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
          The subscriber list belongs to the site owner. Add your address to <code className="font-mono text-sm">NEWSLETTER_ADMIN_EMAILS</code>{" "}
          to manage it.
        </p>
        <Link href="/dashboard" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to dashboard
        </Link>
      </div>
    );
  }

  const counts = subscribers.counts();
  const recent = subscribers.list({ limit: 12 });
  const history = newsletters.list(8);
  const outbox = await listOutbox(5);

  return (
    <div className="container-x max-w-4xl py-10">
      <Link
        href="/dashboard"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-zinc-600 underline-offset-4 hover:text-brand-700 hover:underline dark:text-zinc-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Dashboard
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Newsletter</p>
          <h1 className="mt-3">The list and the letter</h1>
        </div>
        <a href="/api/newsletter/export" className="btn-secondary">
          <Download className="h-4 w-4" aria-hidden /> Export CSV
        </a>
      </div>

      {/* Counts */}
      <dl className="mt-8 grid grid-cols-2 gap-px border border-zinc-200 bg-zinc-200 sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-800">
        {[
          ["Confirmed", counts.confirmed],
          ["Unsubscribed", counts.unsubscribed],
          ["Total", counts.total],
          ["Sends", history.filter((h) => h.sent_at).length],
        ].map(([label, value]) => (
          <div key={label as string} className="bg-paper p-4 dark:bg-zinc-950">
            <dt className="eyebrow">{label}</dt>
            <dd className="tnum mt-1 font-display text-2xl text-zinc-900 dark:text-white">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Composer */}
      <section className="mt-12" aria-labelledby="compose-heading">
        <h2 id="compose-heading" className="text-xl">
          Write a letter
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          No provider is configured, so each recipient is written to the outbox as a real <code className="font-mono text-xs">.eml</code>{" "}
          file you can open in any mail client.
        </p>
        <div className="mt-5">
          <NewsletterComposer recipientCount={counts.confirmed} />
        </div>
      </section>

      {/* History */}
      <section className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800" aria-labelledby="history-heading">
        <h2 id="history-heading" className="text-xl">
          Sent
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">Nothing sent yet.</p>
        ) : (
          <ul className="mt-5 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <span className="text-sm font-medium text-zinc-900 dark:text-white">{h.subject}</span>
                <span className="tnum text-xs text-zinc-500">
                  {h.sent_at ? `${h.recipient_count} recipient${h.recipient_count === 1 ? "" : "s"} · ${h.sent_at.slice(0, 16).replace("T", " ")}` : "draft"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Subscribers */}
      <section className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800" aria-labelledby="subs-heading">
        <h2 id="subs-heading" className="text-xl">
          Latest subscribers
        </h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">No signups yet — the form is in the footer and on /newsletter.</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
                  <th className="py-2 pr-4 text-[13px] font-medium uppercase tracking-wide text-zinc-500">Email</th>
                  <th className="py-2 pr-4 text-[13px] font-medium uppercase tracking-wide text-zinc-500">Status</th>
                  <th className="py-2 pr-4 text-[13px] font-medium uppercase tracking-wide text-zinc-500">Source</th>
                  <th className="py-2 text-[13px] font-medium uppercase tracking-wide text-zinc-500">Joined</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((s) => (
                  <tr key={s.id} className="border-b border-zinc-200 dark:border-zinc-800">
                    <td className="py-2.5 pr-4 text-zinc-800 dark:text-zinc-200">{s.email}</td>
                    <td className="py-2.5 pr-4">
                      <span className={s.status === "confirmed" ? "badge bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-300" : "badge bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}>
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-zinc-500">{s.source ?? "—"}</td>
                    <td className="tnum py-2.5 text-zinc-500">{s.created_at.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Outbox */}
      <section className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800" aria-labelledby="outbox-heading">
        <h2 id="outbox-heading" className="flex items-center gap-2 text-xl">
          <FileText className="h-5 w-5 text-zinc-400" aria-hidden /> Outbox
        </h2>
        {outbox.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Empty. Files appear in <code className="font-mono text-xs">data/outbox</code> after the first send.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-zinc-200 border-t border-zinc-200 font-mono text-xs dark:divide-zinc-800 dark:border-zinc-800">
            {outbox.map((f) => (
              <li key={f.file} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                <span className="break-all text-zinc-800 dark:text-zinc-200">{f.file}</span>
                <span className="tnum text-zinc-500">{(f.bytes / 1024).toFixed(1)} KB · {f.modified.slice(0, 16).replace("T", " ")}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
