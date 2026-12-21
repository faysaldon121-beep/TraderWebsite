import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { qrCodes, scans } from "@/lib/db";
import ScanChart from "@/components/dashboard/scan-chart";
import QrSettings from "@/components/dashboard/qr-settings";
import { ArrowLeft, Globe2, MapPin, MonitorSmartphone, AppWindow, Compass, Fingerprint } from "lucide-react";
import { siteUrl as canonicalOrigin } from "@/lib/site";

export const metadata: Metadata = { title: "QR analytics", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const BREAKDOWNS = [
  { key: "countries", label: "Top countries", icon: Globe2 },
  { key: "cities", label: "Top cities", icon: MapPin },
  { key: "devices", label: "Devices", icon: MonitorSmartphone },
  { key: "os", label: "Operating systems", icon: AppWindow },
  { key: "browsers", label: "Browsers", icon: Compass },
] as const;

export default async function QrAnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/signin?next=/dashboard");
  const { id } = await params;
  const row = qrCodes.byId(id);
  if (!row || row.user_id !== user.id) notFound();

  const stats = scans.stats(id, 30);
  const siteUrl = canonicalOrigin();
  const shortUrl = row.short_code ? `${siteUrl}/r/${row.short_code}` : "";
  const style = JSON.parse(row.style || "{}");

  return (
    <div className="container-x py-10">
      <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-brand-600">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to dashboard
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{row.name}</h1>
          <p className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
            <span className={`badge ${row.is_active ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"}`}>
              {row.is_active ? "Active" : "Disabled"}
            </span>
            {row.expires_at && <span>Expires {new Date(row.expires_at).toLocaleDateString()}</span>}
            {row.password_hash && <span>Password protected</span>}
          </p>
        </div>
        <p className="font-mono text-xs text-zinc-500">{row.destination_url}</p>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-4"><dt className="text-xs font-semibold text-zinc-500">Total scans</dt><dd className="mt-1 text-2xl font-semibold">{stats.total.toLocaleString()}</dd></div>
        <div className="card p-4"><dt className="flex items-center gap-1 text-xs font-semibold text-zinc-500"><Fingerprint className="h-3 w-3" /> Unique (hashed IP)</dt><dd className="mt-1 text-2xl font-semibold">{stats.unique.toLocaleString()}</dd></div>
        <div className="card p-4"><dt className="text-xs font-semibold text-zinc-500">Last 30 days</dt><dd className="mt-1 text-2xl font-semibold">{stats.byDay.reduce((a, b) => a + b.count, 0)}</dd></div>
        <div className="card p-4"><dt className="text-xs font-semibold text-zinc-500">Best day</dt><dd className="mt-1 text-2xl font-semibold">{Math.max(0, ...stats.byDay.map((d) => d.count))}</dd></div>
      </dl>

      <div className="card mt-4 p-5">
        <h2 className="text-sm font-bold">Scans per day</h2>
        <div className="mt-4"><ScanChart data={stats.byDay} days={30} /></div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BREAKDOWNS.map((b) => {
          const rows = stats[b.key];
          const max = Math.max(1, ...rows.map((r) => r.count));
          return (
            <div key={b.key} className="card p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-zinc-500"><b.icon className="h-3.5 w-3.5" /> {b.label}</h3>
              {rows.length === 0 ? (
                <p className="mt-3 text-xs text-zinc-400">No data yet.</p>
              ) : (
                <ul className="mt-3 space-y-1.5">
                  {rows.map((r) => (
                    <li key={r.name}>
                      <div className="flex justify-between text-xs"><span className="truncate">{r.name}</span><span className="tabular-nums text-zinc-500">{r.count}</span></div>
                      <div className="mt-0.5 h-1 rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div className="h-1 rounded-full bg-brand-500" style={{ width: `${(r.count / max) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <h2 className="mb-3 mt-8 text-lg font-bold">Manage this code</h2>
      <QrSettings
        id={row.id}
        name={row.name}
        destinationUrl={row.destination_url}
        isActive={!!row.is_active}
        expiresAt={row.expires_at}
        hasPassword={!!row.password_hash}
        shortUrl={shortUrl}
        style={style}
      />

      <p className="mt-6 text-[11px] leading-relaxed text-zinc-500">
        Privacy note: scans are counted with a salted hash of the IP address, plus coarse location and user-agent category.
        We never store raw IPs, and honour <code>DNT: 1</code> and <code>Sec-GPC</code> — those visitors are counted but not profiled.
        Stats shown here cover the last 30 days.
      </p>
    </div>
  );
}
