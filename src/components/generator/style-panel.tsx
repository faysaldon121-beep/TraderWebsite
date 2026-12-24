"use client";
import { useRef, useState } from "react";
import { ChevronDown, Upload, Trash2, Sparkles, AlertTriangle, ImageIcon } from "lucide-react";
import type { QrStyle } from "@/lib/qr-style";
import { PRESETS, contrastWarnings } from "@/lib/qr-style";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-zinc-200 last:border-0 dark:border-zinc-800">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-3.5 text-left text-sm font-semibold" aria-expanded={open}>
        {title}
        <ChevronDown className={cn("h-4 w-4 text-zinc-400 transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="space-y-3 pb-4">{children}</div>}
    </div>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  const commit = (v: string) => {
    setText(v);
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onChange(v.toLowerCase());
  };
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2 rounded-lg border border-zinc-300 p-1.5 dark:border-zinc-700">
        <label className="relative cursor-pointer">
          <span className="block h-7 w-7 rounded-md border border-black/10" style={{ background: value }} />
          <input type="color" value={value} onChange={(e) => { onChange(e.target.value); setText(e.target.value); }} className="absolute inset-0 cursor-pointer opacity-0" aria-label={`${label} color picker`} />
        </label>
        <input
          value={text}
          onChange={(e) => commit(e.target.value)}
          onBlur={() => setText(value)}
          className="w-full bg-transparent font-mono text-xs uppercase outline-none"
          aria-label={`${label} hex value`}
          maxLength={7}
        />
      </div>
    </div>
  );
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800" role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.v}
            onClick={() => onChange(o.v)}
            aria-pressed={value === o.v}
            className={cn("flex-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-semibold transition", value === o.v ? "bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200")}
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function StylePanel({ style, setStyle, onApplyPreset }: { style: QrStyle; setStyle: (p: Partial<QrStyle>) => void; onApplyPreset: (p: Partial<QrStyle>) => void }) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const warnings = contrastWarnings(style);

  const onLogo = (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|svg\+xml)$/.test(file.type)) { toast("Logo must be PNG, JPG or SVG", "error"); return; }
    if (file.size > 1.5 * 1024 * 1024) { toast("Logo must be under 1.5 MB", "error"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      // Auto-bump error correction: logos hide modules.
      setStyle({ logo: String(reader.result), errorLevel: "H" });
      toast("Logo added — error correction set to H");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h2 className="text-sm font-bold">Customize</h2>
        <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">Live</span>
      </div>

      {/* Presets */}
      <div className="border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
        <span className="label flex items-center gap-1"><Sparkles className="h-3 w-3" /> Templates</span>
        <div className="grid grid-cols-4 gap-2">
          {PRESETS.map((p) => (
            <button key={p.name} onClick={() => onApplyPreset(p.style)} className="group rounded-lg border border-zinc-200 p-2 text-center transition hover:border-brand-400 dark:border-zinc-700" title={`${p.name} preset`}>
              <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-md" style={{ background: p.style.bg || "#fff" }}>
                <span className="grid h-5 w-5 grid-cols-2 gap-0.5">
                  <span className="rounded-[2px]" style={{ background: p.style.gradFrom || p.style.fg }} />
                  <span className="rounded-[2px] opacity-70" style={{ background: p.style.fg }} />
                  <span className="rounded-[2px] opacity-70" style={{ background: p.style.fg }} />
                  <span className="rounded-[2px]" style={{ background: p.style.gradTo || p.style.fg }} />
                </span>
              </span>
              <span className="mt-1 block text-[10px] font-semibold text-zinc-500 group-hover:text-brand-600">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-4">
        <Section title="Colors" defaultOpen>
          <div className="grid grid-cols-2 gap-2">
            <ColorInput label="Foreground" value={style.fg} onChange={(v) => setStyle({ fg: v })} />
            <ColorInput label="Background" value={style.bg} onChange={(v) => setStyle({ bg: v })} />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={style.gradient} onChange={(e) => setStyle({ gradient: e.target.checked })} className="h-4 w-4 rounded accent-brand-600" />
            Use a gradient
          </label>
          {style.gradient && (
            <div className="grid grid-cols-2 gap-2">
              <ColorInput label="Gradient from" value={style.gradFrom} onChange={(v) => setStyle({ gradFrom: v })} />
              <ColorInput label="Gradient to" value={style.gradTo} onChange={(v) => setStyle({ gradTo: v })} />
            </div>
          )}
          {warnings.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <p className="mb-1 flex items-center gap-1 font-bold"><AlertTriangle className="h-3 w-3" /> Scanability</p>
              <ul className="list-inside list-disc space-y-0.5">
                {warnings.map((w) => <li key={w}>{w}</li>)}
              </ul>
            </div>
          )}
        </Section>

        <Section title="Shapes & eyes">
          <Segmented label="Dot style" value={style.dotStyle} onChange={(v) => setStyle({ dotStyle: v })} options={[
            { v: "square", l: "Square" }, { v: "rounded", l: "Rounded" }, { v: "dots", l: "Dots" }, { v: "classy", l: "Classy" }, { v: "extra-rounded", l: "Extra" },
          ]} />
          <Segmented label="Eye style" value={style.cornerStyle} onChange={(v) => setStyle({ cornerStyle: v })} options={[
            { v: "square", l: "Square" }, { v: "dot", l: "Dot" }, { v: "extra-rounded", l: "Rounded" },
          ]} />
          <div className="grid grid-cols-2 gap-2">
            <ColorInput label="Eye color" value={style.eyeColor} onChange={(v) => setStyle({ eyeColor: v })} />
            <ColorInput label="Eye ball color" value={style.eyeBallColor} onChange={(v) => setStyle({ eyeBallColor: v })} />
          </div>
        </Section>

        <Section title="Logo">
          {style.logo ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={style.logo} alt="Uploaded logo" className="h-12 w-12 rounded-lg border border-zinc-200 object-contain p-1 dark:border-zinc-700" />
              <div className="flex-1">
                <label className="label" htmlFor="logo-size">Size · {Math.round(style.logoSize * 100)}%</label>
                <input id="logo-size" type="range" min={0.1} max={0.4} step={0.01} value={style.logoSize} onChange={(e) => setStyle({ logoSize: Number(e.target.value) })} className="w-full accent-brand-600" />
              </div>
              <button onClick={() => setStyle({ logo: null })} className="btn-ghost p-2 text-red-600" aria-label="Remove logo"><Trash2 className="h-4 w-4" /></button>
            </div>
          ) : (
            <button onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-1 rounded-lg border-2 border-dashed border-zinc-300 py-5 text-xs font-medium text-zinc-500 transition hover:border-brand-400 hover:text-brand-600 dark:border-zinc-700">
              <Upload className="h-4 w-4" /> Upload PNG, JPG or SVG <span className="text-[10px] font-normal">max 1.5 MB · stays in your browser</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={(e) => onLogo(e.target.files?.[0])} />
          {style.logo && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={style.logoBg} onChange={(e) => setStyle({ logoBg: e.target.checked })} className="h-4 w-4 rounded accent-brand-600" />
              Logo background &amp; clear dots behind it
            </label>
          )}
        </Section>

        <Section title="Frame & call to action">
          <Segmented label="Frame" value={style.frame} onChange={(v) => setStyle({ frame: v })} options={[
            { v: "none", l: "None" }, { v: "scan-me", l: "Scan me" }, { v: "custom", l: "Custom" },
          ]} />
          {style.frame === "custom" && (
            <div>
              <label className="label" htmlFor="frame-text">Frame text</label>
              <input id="frame-text" className="input" maxLength={40} placeholder="Tap to order" value={style.frameText} onChange={(e) => setStyle({ frameText: e.target.value })} />
            </div>
          )}
          {style.frame !== "none" && <ColorInput label="Frame color" value={style.frameColor} onChange={(v) => setStyle({ frameColor: v })} />}
        </Section>

        <Section title="Advanced">
          <div>
            <label className="label" htmlFor="ec-level">Error correction</label>
            <select id="ec-level" className="input" value={style.errorLevel} onChange={(e) => setStyle({ errorLevel: e.target.value as QrStyle["errorLevel"] })}>
              <option value="L">L — 7% recovery (smallest)</option>
              <option value="M">M — 15% recovery (default)</option>
              <option value="Q">Q — 25% recovery</option>
              <option value="H">H — 30% recovery (best for logos)</option>
            </select>
            <p className="hint">{style.logo ? "Suggested: H (you have a logo)." : "Suggested: M for most codes."}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label" htmlFor="margin">Margin · {style.margin}px</label>
              <input id="margin" type="range" min={0} max={40} value={style.margin} onChange={(e) => setStyle({ margin: Number(e.target.value) })} className="w-full accent-brand-600" />
            </div>
            <div>
              <label className="label" htmlFor="size">Size · {style.size}px</label>
              <input id="size" type="range" min={300} max={2000} step={100} value={style.size} onChange={(e) => setStyle({ size: Number(e.target.value) })} className="w-full accent-brand-600" />
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
}
