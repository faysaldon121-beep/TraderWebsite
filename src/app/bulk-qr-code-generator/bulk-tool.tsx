"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, FileUp, Loader2, AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { bulkLimit, parseBulkCsv, type BulkRow } from "@/lib/bulk";
import { useSession } from "@/components/use-session";
import { buildBulkZip } from "@/lib/bulk-zip";
import { useToast } from "@/components/ui/toast";

export default function BulkTool({ plan: planProp, limit: limitProp, signedIn }: { plan?: "free" | "pro"; limit?: number; signedIn?: boolean } = {}) {
  // The page is static, so the plan arrives from /api/me after first paint.
  const session = useSession();
  const plan = planProp ?? session.plan;
  const limit = limitProp ?? bulkLimit(plan);
  const { toast } = useToast();
  const [rows, setRows] = useState<BulkRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [fg, setFg] = useState("#000000");
  const [bg, setBg] = useState("#ffffff");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [pasted, setPasted] = useState("");

  const readText = (text: string) => {
    const parsed = parseBulkCsv(text);
    setRows(parsed.rows);
    setErrors(parsed.errors);
    if (parsed.rows.length === 0) toast("No rows with a link in them", "error");
    return parsed.rows.length;
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast("That file is over 2 MB — split it in two", "error"); return; }
    readText(await file.text());
  };

  const generate = async () => {
    if (rows.length === 0) { toast("Add your list first", "error"); return; }
    if (rows.length > limit) { toast(`Your plan makes up to ${limit} codes at a time`, "error"); return; }
    setBusy(true);
    setProgress({ done: 0, total: rows.length });
    try {
      const bytes = await buildBulkZip(rows, {
        fg, bg,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      // Everything below happens locally — the ZIP is assembled in this tab.
      const blob = new Blob([bytes as BlobPart], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `easyqr-qr-codes-${rows.length}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      toast(`Downloaded ${rows.length} QR codes`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Could not make the ZIP", "error");
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">1. Add your list</h2>
            <p className="text-xs text-zinc-500">
              {plan === "pro" ? "Pro plan · up to 1,000 codes at once" : signedIn ? "Free plan · up to 20 codes at once" : "Not signed in · up to 20 codes at once"}
            </p>
          </div>
          {plan === "free" && <Link href="/pricing" className="badge bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">Need 1000? Go Pro</Link>}
        </div>
        <label
          onDragOver={(e) => { e.preventDefault(); }}
          onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
          className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 py-8 transition hover:border-brand-400 hover:bg-brand-50/40 dark:border-zinc-700 dark:hover:bg-brand-950/20"
        >
          <FileUp className="h-6 w-6 text-zinc-400" />
          <span className="text-sm font-semibold">Choose a .csv file</span>
          <span className="text-xs text-zinc-500">or drop it here · max 2 MB · in Excel or Sheets: File → Save as → CSV</span>
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>

        <details className="mt-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer list-none text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            No file? Paste the rows here
          </summary>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={5}
            spellCheck={false}
            placeholder={"label,link\nSummer menu,https://example.com/menu"}
            className="mt-2 w-full rounded-lg border border-zinc-300 bg-white p-2 font-mono text-[11px] outline-none focus:border-brand-500 dark:border-zinc-700 dark:bg-zinc-900"
          />
          <button
            type="button"
            className="btn-secondary mt-2 px-3 py-1.5 text-xs"
            onClick={() => { if (readText(pasted) > 0) setPasted(""); }}
            disabled={!pasted.trim()}
          >
            Use these rows
          </button>
        </details>

        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" /> Your CSV and the generated codes never leave this browser tab.
        </p>

        {errors.length > 0 && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="flex items-center gap-1 font-bold"><AlertTriangle className="h-3.5 w-3.5" /> {errors.length} note{errors.length > 1 ? "s" : ""}</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5">{errors.slice(0, 6).map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">2. Check your {rows.length} codes</h2>
            <span className={rows.length > limit ? "badge bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" : "badge bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"}>
              <CheckCircle2 className="h-3 w-3" /> limit {limit}
            </span>
          </div>
          <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-zinc-50 dark:bg-zinc-900">
                <tr><th className="px-3 py-2 font-semibold">#</th><th className="px-3 py-2 font-semibold">Label</th><th className="px-3 py-2 font-semibold">Link</th></tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-zinc-100 dark:border-zinc-800">
                    <td className="px-3 py-1.5 text-zinc-400">{i + 1}</td>
                    <td className="max-w-[140px] truncate px-3 py-1.5 font-medium">{r.name}</td>
                    <td className="max-w-[320px] truncate px-3 py-1.5 font-mono text-[11px] text-zinc-500">{r.data}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="label" htmlFor="bulk-fg">Code colour</label>
              <input id="bulk-fg" type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-9 w-16 rounded border border-zinc-300 bg-white p-0.5 dark:border-zinc-700" />
            </div>
            <div>
              <label className="label" htmlFor="bulk-bg">Paper colour</label>
              <input id="bulk-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-9 w-16 rounded border border-zinc-300 bg-white p-0.5 dark:border-zinc-700" />
            </div>
            <button className="btn-primary ml-auto" onClick={generate} disabled={busy || rows.length > limit}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {busy && progress ? `Making ${progress.done} of ${progress.total}…` : "Download all"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-zinc-500">One ZIP of print-ready SVGs. Drawn in this tab — no upload, no queue, no watermark.</p>
        </div>
      )}
    </div>
  );
}
