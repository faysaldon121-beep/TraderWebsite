"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { RefreshCw, X, Check, Loader2, Link2, Copy } from "lucide-react";
import { QR_TYPES, formatQrData, validatePayload, type QrType } from "@/lib/qr-data";
import QrTypeIcon from "@/components/qr-type-icon";
import { fetchSession } from "@/components/use-session";
import { DEFAULT_STYLE, type QrStyle } from "@/lib/qr-style";
import TypeForm from "./type-forms";
import StylePanel from "./style-panel";
import DownloadBar from "./download-bar";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

// Heavy-ish QR renderer is client-only; skip SSR and show a skeleton.
const QrPreview = dynamic(() => import("@/components/qr-preview"), {
  ssr: false,
  // Static (no pulse animation): an infinitely animating placeholder that is
  // replaced mid-load interferes with LCP observation in Lighthouse runs.
  loading: () => <div aria-hidden className="h-[344px] w-[344px] rounded-lg bg-zinc-100 dark:bg-zinc-800" />,
});

const DEFAULTS: Record<QrType, Record<string, string>> = {
  url: { url: "" },
  text: { text: "" },
  email: { to: "", subject: "", body: "" },
  phone: { phone: "" },
  sms: { phone: "", message: "" },
  whatsapp: { phone: "", message: "" },
  wifi: { ssid: "", password: "", encryption: "WPA", hidden: "false" },
  vcard: { name: "", phone: "", email: "", company: "", address: "", website: "" },
  location: { query: "" },
  social: { platform: "instagram", handle: "" },
  event: { title: "", start: "", end: "", location: "", description: "" },
  payment: { address: "", coin: "bitcoin" },
};

export default function Generator({ initialType = "url" as QrType, signedIn }: { initialType?: QrType; signedIn?: boolean }) {
  /**
   * Sign-in state starts unknown and stays unknown until an action needs it.
   *
   * The generator is the landing page: it renders as plain static HTML and makes
   * no request of its own. Only "Save to dashboard" and "Make it dynamic" ask
   * who you are, and then only once — everything else, including every export,
   * is drawn in the browser.
   */
  const [authed, setAuthed] = useState<boolean | null>(signedIn ?? null);
  const { toast } = useToast();
  const [type, setType] = useState<QrType>(initialType);
  const [fields, setFields] = useState<Record<string, string>>(DEFAULTS[initialType]);
  const [style, setStyle] = useState<QrStyle>(DEFAULT_STYLE);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [dynamicUrl, setDynamicUrl] = useState<string | null>(null);
  const [dialog, setDialog] = useState<null | "save" | "dynamic">(null);

  /** Resolves the session on demand (one request, once) and caches the answer. */
  const requireAccount = async (): Promise<boolean> => {
    if (authed !== null) return authed;
    const session = await fetchSession();
    setAuthed(session.signedIn);
    return session.signedIn;
  };

  const promptSignIn = (what: string) => {
    toast(`Sign in to ${what} — the code you are editing stays on this page until you do`, "info");
  };

  const allErrors = useMemo(() => validatePayload({ type, fields }), [type, fields]);
  const shownErrors = useMemo(
    () => Object.fromEntries(Object.entries(allErrors).filter(([k]) => touched[k] || (fields[k] && fields[k].trim()))),
    [allErrors, touched, fields]
  );
  const raw = useMemo(() => formatQrData({ type, fields }), [type, fields]);
  // qr-code-styling needs *some* data; keep the preview useful before input.
  const previewData = dynamicUrl || (raw.trim() ? raw : "https://easyqr.app");
  const isPlaceholder = !dynamicUrl && !raw.trim();

  const set = (patch: Record<string, string>) => {
    setFields((f) => ({ ...f, ...patch }));
    setTouched((t) => ({ ...t, ...Object.fromEntries(Object.keys(patch).map((k) => [k, true])) }));
  };
  const setStylePatch = (p: Partial<QrStyle>) => setStyle((s) => ({ ...s, ...p }));

  const switchType = (t: QrType) => {
    setType(t);
    setFields(DEFAULTS[t]);
    setTouched({});
    setDynamicUrl(null);
  };

  const guard = () => {
    if (Object.keys(allErrors).length === 0 && raw.trim()) return true;
    setTouched(Object.fromEntries(Object.keys(DEFAULTS[type]).map((k) => [k, true])));
    toast("Please complete the highlighted fields first", "error");
    return false;
  };

  const shareUrl = dynamicUrl || raw;

  return (
    <div id="generator" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* LEFT: type + form + customization */}
      <div className="min-w-0 space-y-5">
        <div className="card p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="QR code type">
            {QR_TYPES.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={type === t.id}
                onClick={() => switchType(t.id)}
                className={cn(
                  "flex min-h-11 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors",
                  type === t.id
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-zinc-200 text-zinc-600 hover:border-brand-300 hover:text-brand-700 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-brand-700 dark:hover:text-brand-300"
                )}
              >
                <QrTypeIcon type={t.id} className="h-3.5 w-3.5 shrink-0" /> {t.label}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-zinc-50 p-4 dark:bg-zinc-950/50">
            <TypeForm type={type} fields={fields} errors={shownErrors} set={set} />
          </div>
        </div>

        <StylePanel style={style} setStyle={setStylePatch} onApplyPreset={(p) => { setStyle((s) => ({ ...s, ...p })); toast("Template applied"); }} />
      </div>

      {/* RIGHT: sticky preview + download */}
      <div className="lg:order-none">
        <div className="space-y-4 lg:sticky lg:top-20">
          <div className="card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold">Live preview</h2>
              <div className="flex items-center gap-2">
                {isPlaceholder && <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">Example</span>}
                <button onClick={() => { setFields(DEFAULTS[type]); setTouched({}); setDynamicUrl(null); }} className="btn-ghost px-2 py-1 text-[11px]" title="Reset form">
                  <RefreshCw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>
            <div className={cn("qr-stage flex justify-center rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950/60", isPlaceholder && "opacity-60")}>
              <QrPreview data={previewData} style={style} size={280} />
            </div>
            <p className="mt-3 truncate rounded-lg bg-zinc-50 px-2.5 py-1.5 font-mono text-[11px] text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400" title={previewData}>
              {previewData.slice(0, 80)}{previewData.length > 80 ? "…" : ""}
            </p>
            <div className="mt-4">
              <DownloadBar
                data={shareUrl}
                style={style}
                canSave={authed ?? true}
                onSave={() => {
                  if (!guard()) return;
                  void requireAccount().then((ok) => (ok ? setDialog("save") : promptSignIn("save codes")));
                }}
                onDynamic={() => {
                  if (type !== "url" || !raw.trim() || allErrors.url) { toast("Dynamic codes need a valid URL", "error"); return; }
                  void requireAccount().then((ok) => (ok ? setDialog("dynamic") : promptSignIn("create a dynamic QR code")));
                }}
                dynamicUrl={dynamicUrl}
                blocked={isPlaceholder || !raw.trim()}
              />
            </div>
          </div>

          {dynamicUrl && (
            <div className="card border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300"><Check className="h-3.5 w-3.5" /> Dynamic link is live</p>
              <p className="mt-1 break-all font-mono text-[11px] text-emerald-900/80 dark:text-emerald-200/80">{dynamicUrl}</p>
              <div className="mt-2 flex gap-2">
                <button className="btn-secondary px-3 py-1.5 text-xs" onClick={() => navigator.clipboard.writeText(dynamicUrl).then(() => toast("Link copied"))}>
                  <Copy className="h-3 w-3" /> Copy link
                </button>
                <Link href="/dashboard" className="btn-primary px-3 py-1.5 text-xs">Manage &amp; analytics</Link>
              </div>
            </div>
          )}

          <p className="px-1 text-center text-[11px] text-zinc-400">
            Generated entirely in your browser. Static QR content is never uploaded or stored.
          </p>
        </div>
      </div>

      {dialog === "save" && (
        <SaveDialog
          onClose={() => setDialog(null)}
          payload={{ type, fields, style }}
          defaultName={fields.url || fields.ssid || fields.name || fields.text?.slice(0, 40) || "My QR code"}
          onSaved={() => { setDialog(null); toast("Saved to your dashboard"); }}
        />
      )}
      {dialog === "dynamic" && (
        <DynamicDialog
          onClose={() => setDialog(null)}
          name={fields.url || "Dynamic link"}
          destination={raw}
          style={style}
          type={type}
          fields={fields}
          onCreated={(url) => { setDynamicUrl(url); setDialog(null); toast("Dynamic QR created — scan tracking is on"); }}
        />
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="card w-full max-w-md p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="modal-title" className="text-base font-bold">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SaveDialog({ payload, defaultName, onClose, onSaved }: {
  payload: { type: QrType; fields: Record<string, string>; style: QrStyle };
  defaultName: string; onClose: () => void; onSaved: () => void;
}) {
  const [name, setName] = useState(defaultName.slice(0, 80));
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const submit = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/qr", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type: payload.type, data: payload.fields, style: payload.style }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Could not save");
      onSaved();
    } catch (e) { toast(e instanceof Error ? e.message : "Error", "error"); }
    finally { setBusy(false); }
  };
  return (
    <Modal title="Save QR code" onClose={onClose}>
      <label className="label" htmlFor="qr-name">Name</label>
      <input id="qr-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoFocus />
      <p className="hint">You can rename, duplicate or move it into folders later.</p>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={submit} disabled={busy || !name.trim()}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save</button>
      </div>
    </Modal>
  );
}

function DynamicDialog({ destination, name, style, type, fields, onClose, onCreated }: {
  destination: string; name: string; style: QrStyle; type: QrType; fields: Record<string, string>;
  onClose: () => void; onCreated: (shortUrl: string) => void;
}) {
  const { toast } = useToast();
  const [url, setUrl] = useState(destination);
  const [label, setLabel] = useState(name.slice(0, 60));
  const [expires, setExpires] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!/^https?:\/\//i.test(url)) { toast("Destination must be an http(s) URL", "error"); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/dynamic", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: label, type, data: fields, style, destinationUrl: url,
          expiresAt: expires ? new Date(expires).toISOString() : undefined,
          password: password || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create dynamic code");
      onCreated(json.shortUrl);
    } catch (e) { toast(e instanceof Error ? e.message : "Error", "error"); }
    finally { setBusy(false); }
  };

  return (
    <Modal title="Create dynamic QR code" onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="label" htmlFor="dyn-name">Label</label>
          <input id="dyn-name" className="input" value={label} onChange={(e) => setLabel(e.target.value)} maxLength={80} />
        </div>
        <div>
          <label className="label" htmlFor="dyn-url">Destination URL</label>
          <input id="dyn-url" className="input" type="url" value={url} onChange={(e) => setUrl(e.target.value)} />
          <p className="hint">You can change this later without reprinting.</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label" htmlFor="dyn-exp">Expires (optional)</label>
            <input id="dyn-exp" type="date" className="input" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="dyn-pass">Password (optional)</label>
            <input id="dyn-pass" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="None" />
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 text-[11px] text-zinc-600 dark:bg-zinc-950/60 dark:text-zinc-400">
          <Link2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>The QR encodes a short EasyQR link. Scans are counted with a hashed IP — no raw IPs, no tracking cookies.</span>
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={submit} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Create link</button>
      </div>
    </Modal>
  );
}
