import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const SITE_URL = siteUrl();

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/url-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/wifi-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/vcard-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/whatsapp-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/text-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/email-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/phone-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/sms-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/location-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/social-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/event-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/payment-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/qr-code-generator-with-logo", priority: 0.8, freq: "monthly" },
    { path: "/qr-code-monkey-alternative", priority: 0.8, freq: "monthly" },
    { path: "/free-qr-code-generator-no-expiration", priority: 0.8, freq: "monthly" },
    { path: "/qr-code-business-card", priority: 0.8, freq: "monthly" },
    { path: "/scan", priority: 0.8, freq: "monthly" },
    { path: "/bulk-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/newsletter", priority: 0.5, freq: "yearly" },
    { path: "/blog", priority: 0.6, freq: "weekly" },
    { path: "/blog/do-qr-codes-expire", priority: 0.6, freq: "monthly" },
    { path: "/blog/what-a-qr-code-subscription-really-costs", priority: 0.6, freq: "monthly" },
    { path: "/blog/why-wont-my-qr-code-scan", priority: 0.6, freq: "monthly" },
    { path: "/blog/how-to-design-a-qr-code-that-scans", priority: 0.5, freq: "monthly" },
    { path: "/blog/static-vs-dynamic-qr-codes", priority: 0.5, freq: "monthly" },
    { path: "/about", priority: 0.5, freq: "yearly" },
    { path: "/compare", priority: 0.7, freq: "monthly" },
    { path: "/compare/bitly", priority: 0.7, freq: "monthly" },
    { path: "/compare/qr-code-generator", priority: 0.7, freq: "monthly" },
    { path: "/compare/qr-tiger", priority: 0.7, freq: "monthly" },
    { path: "/compare/uniqode", priority: 0.7, freq: "monthly" },
    { path: "/compare/qr-code-monkey", priority: 0.7, freq: "monthly" },
    { path: "/privacy", priority: 0.3, freq: "yearly" },
    { path: "/terms", priority: 0.3, freq: "yearly" },
    { path: "/contact", priority: 0.4, freq: "yearly" },
  ];
  return pages.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
  }));
}
