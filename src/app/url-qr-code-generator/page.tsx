import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "URL QR Code Generator \u2014 free, custom, no signup",
  description: "Turn any link into a QR code for free. Add your logo, pick colors, download PNG or SVG up to 4000px \u2014 or create a dynamic link you can edit after printing.",
  alternates: { canonical: "/url-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "URL QR Code Generator \u2014 free, custom, no signup", description: "Turn any link into a QR code for free. Add your logo, pick colors, download PNG or SVG up to 4000px \u2014 or create a dynamic link you can edit after printing.", url: "/url-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "url",
  path: "/url-qr-code-generator",
  h1: "URL QR code generator",
  intro: "Point a camera at the code and the link opens. Use it on packaging, posters, business cards or slides \u2014 our generator validates the URL, keeps the code high-contrast, and lets you download a print-sharp SVG in one click.",
  tips: ["Validates http/https links", "PNG, SVG, JPG or PDF", "Optional dynamic tracking"],
  steps: [{"title": "Paste your link", "body": "Enter the full URL including https://. The live preview updates as you type and warns you about malformed links before you download."}, {"title": "Style it for the surface", "body": "Match your brand with colors, dot shapes and a logo. Keep the foreground dark and the background light for the best camera performance."}, {"title": "Download and print", "body": "Choose SVG for posters and packaging, or PNG at 1200\u20134000px for screens and small prints. Test one scan before the full print run."}],
  faqs: [{"q": "Is a URL QR code free?", "a": "Yes \u2014 every download format is free with no watermark. Optional accounts add saved code libraries and dynamic links."}, {"q": "What is the difference between a static and dynamic URL QR code?", "a": "A static code stores the URL directly and can never change. A dynamic code stores a short EasyQR link that redirects to your URL, so you can edit the destination later and see scan analytics."}, {"q": "How many characters can a URL QR code hold?", "a": "Around 2,900 characters depending on error correction. Practical marketing links are far shorter; shortened URLs also produce a less dense, easier-to-scan pattern."}, {"q": "Will my link work forever?", "a": "Static codes are self-contained, so they work as long as the destination exists. Dynamic codes work while the EasyQR link is active."}],
  related: [
    { href: "/text-qr-code-generator", label: "Text" },
    { href: "/email-qr-code-generator", label: "Email" },
    { href: "/wifi-qr-code-generator", label: "Wi-Fi" },
    { href: "/location-qr-code-generator", label: "Location" },
    { href: "/social-qr-code-generator", label: "Social media" },
    { href: "/event-qr-code-generator", label: "Event" },
  ],
  reading: ["do-qr-codes-expire", "what-a-qr-code-subscription-really-costs"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
