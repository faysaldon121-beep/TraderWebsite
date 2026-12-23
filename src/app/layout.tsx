import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import CookieBanner from "@/components/cookie-banner";
import { ToastProvider } from "@/components/ui/toast";
import { siteUrl } from "@/lib/site";
import Analytics from "@/components/analytics";

const SITE_URL = siteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "EasyQR — Free QR Code Generator", template: "%s | EasyQR" },
  description:
    "Create custom QR codes for links, Wi-Fi, vCards, WhatsApp and more — free, instant, no signup, no watermark. Download PNG, SVG, JPG or print-ready PDF, at any size.",
  keywords: ["qr code generator", "free qr code", "wifi qr code", "vcard qr code", "qr code with logo", "qr code no watermark"],
  authors: [{ name: "EasyQR" }],
  openGraph: {
    type: "website",
    siteName: "EasyQR",
    title: "EasyQR — Free QR Code Generator",
    description: "Custom QR codes in seconds. No signup, no watermark, unlimited scans.",
    url: SITE_URL,
  },
  twitter: { card: "summary_large_image", title: "EasyQR — Free QR Code Generator", description: "Custom QR codes in seconds. No signup, no watermark." },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  // Google Search Console ownership verification (public token, safe to commit).
  // If a different property is verified later, replace this value.
  verification: { google: "Vb268c-j8ePhMlMuOuToqH_mTeLySb0DK_m_AAklexQ" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const t=localStorage.getItem('easyqr-theme');const d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <ToastProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        <Analytics />
          <CookieBanner />
        </ToastProvider>
      </body>
    </html>
  );
}
