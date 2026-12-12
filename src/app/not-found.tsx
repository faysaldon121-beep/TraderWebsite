import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <div className="text-6xl">🔌</div>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">404 — Page Not Found</h1>
      <p className="mt-2 text-slate-500">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link href="/" className="btn-primary">Go Home</Link>
        <Link href="/products" className="btn-secondary">Browse Products</Link>
      </div>
    </div>
  );
}
