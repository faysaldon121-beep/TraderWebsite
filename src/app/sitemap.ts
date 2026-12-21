import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/url-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/wifi-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/vcard-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/whatsapp-qr-code-generator", priority: 0.9, freq: "monthly" },
    { path: "/scan", priority: 0.8, freq: "monthly" },
    { path: "/bulk-qr-code-generator", priority: 0.8, freq: "monthly" },
    { path: "/pricing", priority: 0.8, freq: "monthly" },
    { path: "/newsletter", priority: 0.5, freq: "yearly" },
    { path: "/blog", priority: 0.6, freq: "weekly" },
    { path: "/blog/do-qr-codes-expire", priority: 0.6, freq: "monthly" },
    { path: "/blog/what-a-qr-code-subscription-really-costs", priority: 0.6, freq: "monthly" },
    { path: "/blog/why-wont-my-qr-code-scan", priority: 0.6, freq: "monthly" },
    { path: "/blog/how-to-design-a-qr-code-that-scans", priority: 0.5, freq: "monthly" },
    { path: "/blog/static-vs-dynamic-qr-codes", priority: 0.5, freq: "monthly" },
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
