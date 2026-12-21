"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Trash2, CopyPlus, Pencil, Check, X, FolderPlus, Search, ExternalLink, Power } from "lucide-react";
import QrPreview from "@/components/qr-preview";
import { DEFAULT_STYLE, type QrStyle } from "@/lib/qr-style";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface LibraryCode {
  id: string; name: string; type: string; data: Record<string, string>; style: QrStyle;
  qrData: string;
  isDynamic: boolean; shortCode: string | null; destinationUrl: string | null; isActive: boolean;
  folderId: string | null; updatedAt: string; scans: number;
}
export interface LibraryFolder { id: string; name: string }

export default function QrLibrary({ codes, folders, siteUrl }: { codes: LibraryCode[]; folders: LibraryFolder[]; siteUrl: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState<string>("all");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newName, setNewName] = useState("");

  const filtered = useMemo(
    () => codes.filter((c) => (folder === "all" || c.folderId === folder) && c.name.toLowerCase().includes(query.toLowerCase())),
    [codes, folder, query]
  );

  const api = async (url: string, init: RequestInit, okMsg: string) => {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init.headers || {}) } });
    if (!res.ok) { toast((await res.json()).error || "Action failed", "error"); return false; }
    toast(okMsg);
    router.refresh();
    return true;
  };

  const rename = async (id: string) => {
    if (!newName.trim()) return;
    if (await api(`/api/qr/${id}`, { method: "PATCH", body: JSON.stringify({ name: newName.trim() }) }, "Renamed")) setRenaming(null);
  };

  const addFolder = async () => {
    const name = prompt("Folder name");
    if (!name?.trim()) return;
    await api("/api/folders", { method: "POST", body: JSON.stringify({ name: name.trim() }) }, "Folder created");
  };

  if (codes.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-3 p-10 text-center">
        <p className="text-sm font-semibold">No saved QR codes yet</p>
        <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-400">Generate one on the home page and hit “Save to dashboard”, or create a dynamic code to start collecting scans.</p>
        <Link href="/" className="btn-primary mt-1">Create a QR code</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input className="input pl-8" placeholder="Search codes…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search saved QR codes" />
        </div>
        <select className="input w-auto" value={folder} onChange={(e) => setFolder(e.target.value)} aria-label="Filter by folder">
          <option value="all">All folders ({codes.length})</option>
          {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <button className="btn-secondary" onClick={addFolder}><FolderPlus className="h-4 w-4" /> Folder</button>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => {
          const shortUrl = c.shortCode ? `${siteUrl}/r/${c.shortCode}` : null;
          const previewData = c.isDynamic ? shortUrl || "https://easyqr.app" : c.qrData || "https://easyqr.app";
          return (
            <li key={c.id} className="card flex gap-3 p-3">
              <div className="shrink-0 rounded-lg bg-white p-1 dark:bg-zinc-950">
                <QrPreview data={previewData} style={{ ...DEFAULT_STYLE, ...c.style }} size={80} />
              </div>
              <div className="min-w-0 flex-1">
                {renaming === c.id ? (
                  <div className="flex items-center gap-1">
                    <input className="input px-2 py-1 text-xs" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus onKeyDown={(e) => e.key === "Enter" && rename(c.id)} />
                    <button className="btn-ghost p-1" onClick={() => rename(c.id)} aria-label="Save name"><Check className="h-3.5 w-3.5" /></button>
                    <button className="btn-ghost p-1" onClick={() => setRenaming(null)} aria-label="Cancel"><X className="h-3.5 w-3.5" /></button>
                  </div>
                ) : (
                  <button className="flex w-full items-center gap-1 text-left" onClick={() => { setRenaming(c.id); setNewName(c.name); }}>
                    <span className="truncate text-sm font-bold">{c.name}</span>
                    <Pencil className="h-3 w-3 shrink-0 text-zinc-300" />
                  </button>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="badge bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{c.type}</span>
                  {c.isDynamic ? (
                    <span className={cn("badge", c.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300")}>
                      {c.isActive ? "Dynamic · active" : "Dynamic · off"}
                    </span>
                  ) : (
                    <span className="badge bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">Static</span>
                  )}
                  {c.isDynamic && <span className="text-[11px] text-zinc-500">{c.scans} scans</span>}
                </div>
                {c.isDynamic && shortUrl && (
                  <button onClick={() => navigator.clipboard.writeText(shortUrl).then(() => toast("Short link copied"))} className="mt-1 flex max-w-full items-center gap-1 truncate font-mono text-[10px] text-brand-600 hover:underline dark:text-brand-400">
                    <Copy className="h-2.5 w-2.5 shrink-0" /> {shortUrl.replace(/^https?:\/\//, "")}
                  </button>
                )}
                <div className="mt-2 flex items-center gap-0.5">
                  {c.isDynamic && (
                    <>
                      <Link href={`/dashboard/qr/${c.id}`} className="btn-ghost px-1.5 py-1 text-[11px]" title="Analytics & settings"><ExternalLink className="h-3 w-3" /></Link>
                      <button className="btn-ghost px-1.5 py-1 text-[11px]" title={c.isActive ? "Disable" : "Enable"}
                        onClick={() => api(`/api/qr/${c.id}`, { method: "PATCH", body: JSON.stringify({ isActive: !c.isActive }) }, c.isActive ? "Link disabled" : "Link enabled")}>
                        <Power className={cn("h-3 w-3", c.isActive ? "text-emerald-600" : "text-zinc-400")} />
                      </button>
                    </>
                  )}
                  <button className="btn-ghost px-1.5 py-1 text-[11px]" title="Duplicate"
                    onClick={() => api(`/api/qr/${c.id}/duplicate`, { method: "POST" }, "Duplicated")}>
                    <CopyPlus className="h-3 w-3" />
                  </button>
                  <button className="btn-ghost px-1.5 py-1 text-[11px] text-red-600" title="Delete"
                    onClick={() => { if (confirm(`Delete “${c.name}”?${c.isDynamic ? " The printed QR will stop working." : ""}`)) api(`/api/qr/${c.id}`, { method: "DELETE" }, "Deleted"); }}>
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {filtered.length === 0 && <p className="py-8 text-center text-sm text-zinc-500">No codes match that search.</p>}
    </div>
  );
}
