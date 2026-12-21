import Link from "next/link";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl py-12">
      <nav className="text-xs text-zinc-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand-600">Home</Link><span className="mx-1.5">/</span>
        <Link href="/blog" className="hover:text-brand-600">Blog</Link>
      </nav>
      <article className="prose-blog mt-4">{children}</article>
      <div className="mt-12 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <p className="eyebrow">Try it</p>
        <p className="mt-2 font-display text-lg">Make one for yourself — colours, logo and frame included.</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Free, no account, no watermark on the download.</p>
        <Link href="/" className="btn-primary mt-4">Open the generator</Link>
      </div>
    </div>
  );
}
