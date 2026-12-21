import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { folders, qrCodes, scans, users } from "@/lib/db";
import { LIMITS } from "@/lib/plan";
import QrLibrary, { type LibraryCode } from "@/components/dashboard/qr-library";
import { formatQrData, type QrType } from "@/lib/qr-data";
import { DEFAULT_STYLE, type QrStyle } from "@/lib/qr-style";
import { BarChart3, Link2, QrCode, Mail } from "lucide-react";
import { isNewsletterAdmin } from "@/lib/newsletter";
import { siteUrl as canonicalOrigin } from "@/lib/site";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/signin?next=/dashboard");

  const rows = qrCodes.listByUser(user.id);
  const dynamicCount = rows.filter((r) => r.is_dynamic).length;
  const totalScans = scans.totalForUser(user.id);
  const siteUrl = canonicalOrigin();
  const limits = LIMITS[user.plan];

  const codes: LibraryCode[] = rows.map((r) => {
    const data = JSON.parse(r.data || "{}") as Record<string, string>;
    const style = { ...DEFAULT_STYLE, ...(JSON.parse(r.style || "{}") as Partial<QrStyle>) };
    const display = r.is_dynamic && r.short_code ? `${siteUrl}/r/${r.short_code}` : formatQrData({ type: r.type as QrType, fields: data });
    return {
      id: r.id, name: r.name, type: r.type, data, style, qrData: display,
      isDynamic: !!r.is_dynamic, shortCode: r.short_code, destinationUrl: r.destination_url,
      isActive: !!r.is_active, folderId: r.folder_id, updatedAt: r.updated_at,
      scans: r.is_dynamic ? scans.stats(r.id, 30).total : 0,
    };
  });

  const showNewsletter = isNewsletterAdmin(user);

  const stats = [
    { icon: QrCode, label: "Saved codes", value: rows.length, sub: "static + dynamic" },
    { icon: Link2, label: "Dynamic codes", value: `${dynamicCount}${Number.isFinite(limits.dynamic) ? ` / ${limits.dynamic}` : ""}`, sub: "included free" },
    { icon: BarChart3, label: "Total scans", value: totalScans.toLocaleString(), sub: "last 30 days shown per code" },
  ];

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your dashboard</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {showNewsletter && (
            <Link href="/dashboard/newsletter" className="btn-secondary">
              <Mail className="h-4 w-4" aria-hidden /> Newsletter
            </Link>
          )}
          <Link href="/" className="btn-primary">New static code</Link>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <dt className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 dark:text-zinc-400"><s.icon className="h-3.5 w-3.5" /> {s.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{s.value}<span className="ml-2 text-xs font-medium text-zinc-400">{s.sub}</span></dd>
          </div>
        ))}
      </dl>

      {dynamicCount >= limits.dynamic && (
        <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm dark:border-brand-900 dark:bg-brand-950/40">
          <p className="font-medium">
            You&apos;ve created all {limits.dynamic} dynamic codes this account can hold. Static codes have no limit.
          </p>
        </div>
      )}

      <h2 className="mb-3 mt-8 text-lg font-bold">Saved QR codes</h2>
      <QrLibrary
        codes={codes}
        folders={folders.list(user.id).map((f) => ({ id: f.id, name: f.name }))}
        siteUrl={siteUrl}
      />

      <p className="mt-8 text-xs text-zinc-500">
        Account usage: {users.countQr(user.id)} of 200 saved codes. Need more volume? <Link href="/bulk-qr-code-generator" className="underline">Generate from a list</Link> and get up to {limits.bulk} at once.
      </p>
    </div>
  );
}
