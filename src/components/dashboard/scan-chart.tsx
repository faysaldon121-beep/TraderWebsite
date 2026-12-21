"use client";
import { useState } from "react";

/** Dependency-free scan chart: accessible SVG bars with tooltips on hover/focus. */
export default function ScanChart({ data, days = 30 }: { data: { date: string; count: number }[]; days?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const map = new Map(data.map((d) => [d.date, d.count]));
  const series: { date: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    series.push({ date: d, count: map.get(d) || 0 });
  }
  const max = Math.max(1, ...series.map((s) => s.count));
  const w = 100, h = 32;

  return (
    <div>
      <div className="flex items-end gap-[2px]" style={{ height: 128 }} role="img" aria-label={`Scans per day for the last ${days} days`}>
        {series.map((s, i) => (
          <button
            key={s.date}
            className="group relative flex-1 rounded-t-sm bg-brand-500/80 transition hover:bg-brand-600"
            style={{ height: `${Math.max(2, (s.count / max) * 100)}%` }}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${s.date}: ${s.count} scans`}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
        <span>{series[0]?.date.slice(5)}</span>
        <span>{series[Math.floor(series.length / 2)]?.date.slice(5)}</span>
        <span>Today</span>
      </div>
      <p className="mt-2 h-4 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        {hover !== null ? `${series[hover].date}: ${series[hover].count} scan${series[hover].count === 1 ? "" : "s"}` : ""}
      </p>
      <svg className="hidden" viewBox={`0 0 ${w} ${h}`} aria-hidden><path d="M0 0" /></svg>
    </div>
  );
}
