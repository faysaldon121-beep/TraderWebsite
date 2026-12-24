import createMDX from "@next/mdx";
import remarkGfm from "remark-gfm";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  pageExtensions: ["ts", "tsx", "mdx"],
  serverExternalPackages: ["better-sqlite3"],
  experimental: {
    // Inline the app stylesheet into the HTML instead of a render-blocking
    // <link>: one less request on the critical path (PageSpeed Australia:
    // the single 10.7 KiB CSS file was the only render-blocking request).
    inlineCss: true,
  },
  // Sandbox/preview hosts (and any *.e2b.app preview) may load the dev server.
  allowedDevOrigins: ["*.e2b.app", "*.arena.ai", "localhost:3000"],
  // The page used to live at /bulk. The keyword-bearing URL is canonical now, and
  // the old path keeps working permanently so bookmarks and printed links do not break.
  async redirects() {
    return [{ source: "/bulk", destination: "/bulk-qr-code-generator", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
      { source: "/r/:code*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

// remark-gfm enables markdown tables, strikethrough and task lists in MDX.
const withMDX = createMDX({ extension: /\.mdx?$/, options: { remarkPlugins: [remarkGfm] } });
export default withMDX(nextConfig);
