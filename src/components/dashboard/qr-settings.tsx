"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Download, Loader2, Save, Trash2, ShieldAlert } from "lucide-react";
import QrPreview from "@/components/qr-preview";
import { downloadQr } from "@/components/qr-actions";
import { DEFAULT_STYLE, type QrStyle } from "@/lib/qr-style";
import { useToast } from "@/components/ui/toast";

export default function QrSettings({
  id, name, destinationUrl, isActive, expiresAt, hasPassword, shortUrl, style,
}: {
  id: string; name: string; destinationUrl: string | null; isActive: boolean;
  expiresAt: string | null; hasPassword: boolean; shortUrl: string; style: Partial<QrStyle>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const qrStyle: QrStyle = { ...DEFAULT_STYLE, ...style };
  const [dest, setDest] = useState(destinationUrl || "");
  const [label, setLabel] = useState(name);
  const [active, setActive] = useState(isActive);
  const [expires, setExpires] = useState(expiresAt ? expiresAt.slice(0, 10) : "");
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");

  const save = async () => {
    if (!/^https?:\/\//i.test(dest)) { toast("Destination must start with http:// or https://", "error"); return; }
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        name: label, destinationUrl: dest, isActive: active,
        expiresAt: expires ? new Date(expires + "T23:59:59Z").toISOString() : null,
      };
      if (clearPassword) body.password = null;
      else if (password) body.password = password;
      const res = await fetch(`/api/qr/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error((await res.json()).error || "Could not save");
      toast("Changes saved — the QR code still works");
      setPassword(""); setClearPassword(false);
      router.refresh();
    } catch (e) { toast(e instanceof Error ? e.message : "Error", "error"); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!confirm("Delete this dynamic QR code? Printed copies will stop working.")) return;
    const res = await fetch(`/api/qr/${id}`, { method: "DELETE" });
    if (res.ok) { toast("Deleted"); router.push("/dashboard"); }
    else toast("Could not delete", "error");
  };

  const report = async () => {
    const res = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason, qrCodeId: id, url: dest }) });
    if (res.ok) { toast("Report submitted — thank you"); setReportOpen(false); setReason(""); }
    else toast("Could not submit report", "error");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="card p-5">
        <h2 className="text-sm font-bold">Link settings</h2>
        <p className="mt-1 text-xs text-zinc-500">Edit the destination anytime — the printed QR keeps working.</p>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="dest">Destination URL</label>
            <input id="dest" className="input" value={dest} onChange={(e) => setDest(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="label">Label</label>
            <input id="label" className="input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="expires">Expiry date (optional)</label>
              <input id="expires" type="date" className="input" value={expires} onChange={(e) => setExpires(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pw">Password (optional)</label>
              <input id="pw" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={hasPassword ? "•••• (set)" : "None"} />
            </div>
          </div>
          {hasPassword && (
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={clearPassword} onChange={(e) => setClearPassword(e.target.checked)} className="h-4 w-4 rounded accent-brand-600" />
              Remove password protection
            </label>
          )}
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 rounded accent-brand-600" />
            Link is active (uncheck to pause scans and redirects)
          </label>
          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn-primary" onClick={save} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save changes</button>
            <button className="btn-ghost text-red-600" onClick={remove}><Trash2 className="h-4 w-4" /> Delete</button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="card flex flex-col items-center p-4">
          <QrPreview data={shortUrl} style={qrStyle} size={200} />
          <div className="mt-3 flex w-full gap-2">
            <button className="btn-secondary flex-1 px-3 py-2 text-xs" onClick={() => navigator.clipboard.writeText(shortUrl).then(() => toast("Copied"))}><Copy className="h-3.5 w-3.5" /> Copy</button>
            <button className="btn-primary flex-1 px-3 py-2 text-xs" onClick={() => downloadQr(shortUrl, qrStyle, "png", 1200).then(() => toast("Downloaded"))}><Download className="h-3.5 w-3.5" /> PNG</button>
          </div>
          <p className="mt-2 break-all text-center font-mono text-[10px] text-zinc-500">{shortUrl}</p>
        </div>
        <button onClick={() => setReportOpen(!reportOpen)} className="btn-ghost w-full justify-start text-xs text-zinc-500">
          <ShieldAlert className="h-3.5 w-3.5" /> Report abuse of this link
        </button>
        {reportOpen && (
          <div className="card p-3">
            <label className="label" htmlFor="reason">What&apos;s wrong with the destination?</label>
            <textarea id="reason" className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Phishing, malware, impersonation…" />
            <button className="btn-primary mt-2 w-full py-1.5 text-xs" onClick={report} disabled={reason.trim().length < 5}>Submit report</button>
          </div>
        )}
      </div>
    </div>
  );
}
