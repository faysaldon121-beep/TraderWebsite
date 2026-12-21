"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, ExternalLink } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useSession } from "@/components/use-session";

export default function UpgradeButton({ signedIn, isPro }: { signedIn?: boolean; isPro?: boolean } = {}) {
  const session = useSession();
  const authed = signedIn ?? session.signedIn;
  const pro = isPro ?? session.plan === "pro";
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [interval, setInterval] = useState<"month" | "year">("month");

  const go = async () => {
    if (!authed) { router.push("/signin?next=/pricing"); return; }
    setBusy(true);
    try {
      if (pro) {
        const res = await fetch("/api/checkout");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Billing portal unavailable");
        window.location.href = json.url;
        return;
      }
      const res = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interval }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.notConfigured ? "Payments aren’t enabled on this deployment yet — everything free still works." : json.error);
      window.location.href = json.url;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {!pro && (
        <div className="mb-3 flex rounded-lg bg-zinc-100 p-1 text-xs font-semibold dark:bg-zinc-800" role="group" aria-label="Billing interval">
          <button onClick={() => setInterval("month")} aria-pressed={interval === "month"} className={`flex-1 rounded-md py-1.5 ${interval === "month" ? "bg-white dark:bg-zinc-950" : "text-zinc-500"}`}>Monthly</button>
          <button onClick={() => setInterval("year")} aria-pressed={interval === "year"} className={`flex-1 rounded-md py-1.5 ${interval === "year" ? "bg-white dark:bg-zinc-950" : "text-zinc-500"}`}>Yearly · save 17%</button>
        </div>
      )}
      <button onClick={go} disabled={busy} className="btn-primary w-full py-2.5">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isPro ? <ExternalLink className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        {isPro ? "Manage subscription" : signedIn ? "Upgrade to Pro" : "Sign in to upgrade"}
      </button>
    </div>
  );
}
