"use client";
import { useState } from "react";
import { Download, Copy, Printer, Save, Loader2, Link2, Sheet } from "lucide-react";
import type { QrStyle } from "@/lib/qr-style";
import { downloadQr, copyQrImage } from "@/components/qr-actions";
import { useToast } from "@/components/ui/toast";

const FORMATS = [
  { id: "png", label: "PNG · best for web & print" },
  { id: "svg", label: "SVG · infinite vector" },
  { id: "jpg", label: "JPG · smaller file" },
  { id: "pdf", label: "PDF · print-ready A4" },
] as const;
const SIZES = [400, 600, 800, 1200, 2000, 4000];

export async function printQr(data: string, style: QrStyle) {
  // Imported here, not at module scope: qr-code-styling needs a browser, and this
  // module is part of the page's server-rendered graph.
  const [{ default: QRCodeStyling }, { buildOptions }] = await Promise.all([
    import("qr-code-styling"),
    import("@/lib/qr-options"),
  ]);
  const qr = new QRCodeStyling(buildOptions(data, style, 1200));
  const blob = (await qr.getRawData("svg")) as Blob;
  const url = URL.createObjectURL(blob);
  const w = window.open("", "_blank");
  if (!w) { URL.revokeObjectURL(url); return; }
  w.document.write(
    `<!doctype html><title>EasyQR QR</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;font-family:system-ui,sans-serif">
       <div style="text-align:center">
         <img src="${url}" alt="QR code" style="width:70vmin;height:70vmin" onload="setTimeout(function(){window.print()},150)">
         <p style="color:#71717a;font-size:12px;margin-top:8px">Made with EasyQR — free QR code generator</p>
       </div>
     </body>`
  );
  w.document.close();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function DownloadBar({
  data, style, canSave, onSave, onDynamic, dynamicUrl, blocked = false,
}: {
  data: string;
  style: QrStyle;
  canSave: boolean;
  onSave: () => void;
  onDynamic: () => void;
  dynamicUrl?: string | null;
  /** True while the form is incomplete — keeps placeholder codes out of downloads. */
  blocked?: boolean;
}) {
  const { toast } = useToast();
  const [format, setFormat] = useState<(typeof FORMATS)[number]["id"]>("png");
  const [size, setSize] = useState(1200);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, msg: string) => {
    setBusy(true);
    try { await fn(); toast(msg); }
    catch (e) { toast(e instanceof Error ? e.message : "Something went wrong", "error"); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button
          className="btn-primary flex-1 py-3 text-[15px]"
          disabled={busy || blocked}
          title={blocked ? "Fill in the fields to enable downloads" : undefined}
          onClick={() => run(() => downloadQr(data, style, format, format === "svg" ? Math.max(size, 1000) : size, "easyqr-qr"), `Downloaded ${format.toUpperCase()}`)}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download
        </button>
        <button className="btn-secondary px-3" disabled={blocked} onClick={() => run(async () => { await copyQrImage(data, style); }, "QR image copied to clipboard")} aria-label="Copy QR image to clipboard" title="Copy image">
          <Copy className="h-4 w-4" />
        </button>
        <button className="btn-secondary px-3" disabled={blocked} onClick={() => run(() => printQr(data, style), "Opened print dialog")} aria-label="Print QR code" title="Print">
          <Printer className="h-4 w-4" />
        </button>
      </div>

      {blocked && <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">Add your content above — the preview currently shows an example.</p>}

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="dl-format" className="label">Format</label>
          <select id="dl-format" className="input" value={format} onChange={(e) => setFormat(e.target.value as typeof format)}>
            {FORMATS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="dl-size" className="label">Size</label>
          <select id="dl-size" className="input" value={size} onChange={(e) => setSize(Number(e.target.value))} disabled={format === "svg"}>
            {SIZES.map((s) => <option key={s} value={s}>{s} × {s}px</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        {canSave ? (
          <>
            <button onClick={onSave} className="btn-secondary w-full justify-start">
              <Save className="h-4 w-4" /> Save to dashboard
            </button>
            <button onClick={onDynamic} className="btn-secondary w-full justify-start">
              <Link2 className="h-4 w-4" /> {dynamicUrl ? "Manage dynamic link" : "Make it dynamic (track scans)"}
            </button>
            {dynamicUrl && (
              <p className="break-all rounded-lg bg-emerald-50 px-3 py-2 font-mono text-[11px] text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                {dynamicUrl}
              </p>
            )}
            <a href="/bulk-qr-code-generator" className="btn-ghost w-full justify-start text-xs"><Sheet className="h-3.5 w-3.5" /> Make many codes at once</a>
          </>
        ) : (
          <div className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400">
            <p className="font-semibold text-zinc-800 dark:text-zinc-200">Static QR — free forever</p>
            <p className="mt-1">Downloads need no account. <a href="/signin" className="font-semibold text-brand-600 underline">Sign in</a> to save codes, track scans, and edit destinations after printing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
