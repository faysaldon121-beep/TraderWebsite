import type { Metadata } from "next";
import UnsubscribeConfirm from "./unsubscribe-confirm";

export const metadata: Metadata = {
  title: "Unsubscribe",
  description: "Remove your address from the EasyQR letter.",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <div className="container-x max-w-xl py-16">
      <p className="eyebrow">Mailing list</p>
      <h1 className="mt-3">Unsubscribe</h1>
      <p className="mt-4 text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
        One click and you are off the list. We keep the address as a record of the removal so a later import cannot
        quietly add you back — nothing else.
      </p>
      <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <UnsubscribeConfirm token={token} />
      </div>
    </div>
  );
}
