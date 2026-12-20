/**
 * AdSense-ready slot. Renders nothing unless NEXT_PUBLIC_ADSENSE_CLIENT is set,
 * and never for Pro users. Placeholder keeps layout shift at zero.
 */
export default function AdSlot({ slot, label = "Advertisement", isPro = false }: { slot: string; label?: string; isPro?: boolean }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  if (isPro || !client) return null;
  return (
    <div className="no-print my-8">
      <p className="mb-1 text-center text-[10px] uppercase tracking-widest text-zinc-400">{label}</p>
      <div className="flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-900/40">
        <ins
          className="adsbygoogle block w-full"
          style={{ display: "block", minHeight: 90 }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
