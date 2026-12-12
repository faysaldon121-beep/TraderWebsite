import type { Metadata } from 'next';
import Link from 'next/link';
import { CartProvider } from '@/components/cart-provider';
import Header from '@/components/header';
import Footer from '@/components/footer';
import WhatsAppFab from '@/components/whatsapp-fab';
import { BUSINESS } from '@/lib/content';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'PC parts in Pakistan | Al Masoom Trader',
    template: '%s | Al Masoom Trader',
  },
  description:
    'Graphics cards, processors, motherboards and more. Based in Faisalabad, with delivery across Pakistan. Browse online or ask us for help choosing.',
  keywords: ['graphics card', 'gpu', 'pc hardware', 'pakistan', 'faisalabad', 'al masoom trader'],
  openGraph: {
    type: 'website',
    siteName: 'Al Masoom Trader',
    title: 'PC parts in Pakistan | Al Masoom Trader',
    description: 'PC parts and helpful advice from our shop in Faisalabad. Delivery across Pakistan.',
    locale: 'en_PK',
  },
  robots: { index: true, follow: true },
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
        <Header siteName="Al Masoom Trader" />
      <a href="#main" className="skip-link">Skip to content</a>
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppFab />
      <noscript>
        <div className="border-t border-amber-200 bg-amber-50 px-6 py-3 text-center text-sm text-amber-800">
          JavaScript is disabled — browsing works, but the cart needs JavaScript.{' '}
          <Link href="/contact" className="font-bold underline">Contact us</Link> to order directly.
        </div>
      </noscript>
    </CartProvider>
  );
}
