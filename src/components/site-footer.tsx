import Link from "next/link";
import NewsletterSignup from "./newsletter-signup";

const COLS = [
  {
    title: "Generators",
    links: [
      { href: "/url-qr-code-generator", label: "URL QR code" },
      { href: "/text-qr-code-generator", label: "Text QR code" },
      { href: "/email-qr-code-generator", label: "Email QR code" },
      { href: "/phone-qr-code-generator", label: "Phone QR code" },
      { href: "/sms-qr-code-generator", label: "SMS QR code" },
      { href: "/whatsapp-qr-code-generator", label: "WhatsApp QR code" },
      { href: "/wifi-qr-code-generator", label: "Wi-Fi QR code" },
      { href: "/vcard-qr-code-generator", label: "vCard QR code" },
      { href: "/qr-code-business-card", label: "Business card QR" },
      { href: "/location-qr-code-generator", label: "Location QR code" },
      { href: "/social-qr-code-generator", label: "Social media QR code" },
      { href: "/event-qr-code-generator", label: "Event QR code" },
      { href: "/payment-qr-code-generator", label: "Payment QR code" },
      { href: "/qr-code-generator-with-logo", label: "QR code with logo" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/", label: "QR generator" },
      { href: "/scan", label: "QR scanner" },
      { href: "/bulk-qr-code-generator", label: "Generate in bulk" },
      { href: "/qr-code-monkey-alternative", label: "QR Code Monkey alternative" },
      { href: "/free-qr-code-generator-no-expiration", label: "No-expiration QR generator" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: "/blog/do-qr-codes-expire", label: "Do QR codes expire?" },
      { href: "/blog/what-a-qr-code-subscription-really-costs", label: "What it really costs" },
      { href: "/blog/why-wont-my-qr-code-scan", label: "Why won't it scan?" },
      { href: "/blog/static-vs-dynamic-qr-codes", label: "Static vs dynamic" },
      { href: "/compare", label: "Compare platforms" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="no-print mt-24 border-t border-zinc-200 dark:border-zinc-800">
      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="container-x flex flex-col gap-4 py-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">The EasyQR letter</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Occasional notes on QR codes that survive printing. One email, then quiet.{" "}
              <Link href="/newsletter" className="underline underline-offset-4 hover:text-brand-700 dark:hover:text-brand-400">
                What arrives in it
              </Link>
            </p>
          </div>
          <NewsletterSignup source="footer" />
        </div>
      </div>
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span aria-hidden className="grid h-6 w-6 grid-cols-3 grid-rows-3 gap-[2px]">
              {[1, 1, 1, 1, 0, 0, 1, 0, 1].map((on, i) => (
                <span key={i} className={on ? "bg-brand-600" : "bg-zinc-300 dark:bg-zinc-700"} />
              ))}
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">EasyQR</span>
          </Link>
          <p className="mt-3 max-w-[26ch] text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            QR codes generated in your browser. Static codes never expire, and nothing is watermarked.
          </p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="eyebrow">{c.title}</h2>
            <ul className="mt-3 space-y-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-8 items-center text-sm text-zinc-600 underline-offset-4 transition-colors hover:text-brand-700 hover:underline dark:text-zinc-400 dark:hover:text-brand-400"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="container-x flex flex-col items-start justify-between gap-2 py-5 text-xs text-zinc-500 sm:flex-row sm:items-center dark:text-zinc-500">
          <p>© {new Date().getFullYear()} EasyQR</p>
          <p>Made for people who print things.</p>
        </div>
      </div>
    </footer>
  );
}
