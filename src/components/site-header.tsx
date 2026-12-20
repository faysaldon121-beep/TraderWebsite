"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./theme-toggle";

/** Five destinations, no overlap between "generator" and "generate". */
const NAV = [
  { href: "/", label: "Home" },
  { href: "/bulk-qr-code-generator", label: "Generate" },
  { href: "/scan", label: "Scan" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Blog" },
];

/** The wordmark: a printed grid, drawn rather than iconified. */
function Mark() {
  return (
    <span aria-hidden className="grid h-7 w-7 grid-cols-3 grid-rows-3 gap-[2px]">
      {[1, 1, 1, 1, 0, 0, 1, 0, 1].map((on, i) => (
        <span key={i} className={on ? "bg-brand-600" : "bg-zinc-300 dark:bg-zinc-700"} />
      ))}
    </span>
  );
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="no-print sticky top-0 z-30 border-b border-zinc-200 bg-paper/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="EasyQR home">
          <Mark />
          <span className="font-display text-[1.35rem] font-semibold tracking-tight text-zinc-900 dark:text-white">
            EasyQR
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => {
            const active = isActive(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex min-h-11 items-center px-3 text-sm transition-colors ${
                  active
                    ? "font-medium text-zinc-900 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {n.label}
                {active && <span className="absolute inset-x-2 bottom-0 h-0.5 bg-brand-600" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link href="/signin" className="btn-primary hidden px-4 text-[13px] sm:inline-flex">
            Sign in
          </Link>
          <button
            className="btn-ghost -mr-2 rounded-md p-2 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-zinc-200 bg-paper md:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <nav className="container-x flex flex-col py-2" aria-label="Mobile">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(n.href) ? "page" : undefined}
                className={`flex min-h-11 items-center border-b border-zinc-200 py-2.5 text-sm last:border-0 dark:border-zinc-800 ${
                  isActive(n.href) ? "font-medium text-brand-700 dark:text-brand-400" : "text-zinc-700 dark:text-zinc-300"
                }`}
              >
                {n.label}
              </Link>
            ))}
            <div className="flex gap-2 py-3">
              <Link href="/dashboard" className="btn-secondary flex-1" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link href="/signin" className="btn-primary flex-1" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
