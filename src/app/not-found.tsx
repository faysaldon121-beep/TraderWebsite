import Link from "next/link";
import { QrCode } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white"><QrCode className="h-6 w-6" /></span>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">404 — that code doesn&apos;t exist</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
        The page or short link you followed isn&apos;t here. If you scanned a printed QR code, it may have been disabled or deleted.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Generate a QR code</Link>
        <Link href="/scan" className="btn-secondary">Scan one instead</Link>
      </div>
    </div>
  );
}
