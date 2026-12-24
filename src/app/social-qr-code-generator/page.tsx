import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Social Media QR Code Generator — one code per profile",
  description: "Create a free social media QR code for Instagram, X, TikTok, YouTube, LinkedIn or Facebook. Scanning opens the profile — just the handle needed.",
  alternates: { canonical: "/social-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Social Media QR Code Generator — one code per profile", description: "Create a free social media QR code for Instagram, X, TikTok, YouTube, LinkedIn or Facebook. Scanning opens the profile — just the handle needed.", url: "/social-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "social",
  path: "/social-qr-code-generator",
  h1: "Social media QR code generator",
  intro: "Your handle, made scannable. Pick a platform — Instagram, X, TikTok, YouTube, LinkedIn or Facebook — add the username, and a scan opens the profile directly instead of asking anyone to search and spell.",
  tips: ["Instagram, X, TikTok, YouTube, LinkedIn, Facebook", "Handle only — no URL needed", "One code per profile"],
  steps: [{"title": "Choose the platform", "body": "Pick where the scan should land. Each platform has its own profile format, so the code always points at the right place."}, {"title": "Enter the handle", "body": "Just the username — the @ is optional and stripped. Copy it from the profile itself rather than typing from memory; one swapped letter opens a stranger."}, {"title": "Test while signed out", "body": "Scan with a browser or a signed-out phone profile. You should land on the public profile page, not a login wall or a different account."}],
  faqs: [{"q": "Can one code open several profiles?", "a": "No — a static code holds one link. Print one code per profile, or point a URL code at a link-in-bio page that lists them all. Hosted multi-link pages are a different product, and we would rather say so here than imply otherwise."}, {"q": "What if the handle changes later?", "a": "The printed code still points at the old profile URL. If a platform recycles the old handle to someone else, the code will open their profile — one more reason to only print handles you control."}, {"q": "Do scanners need the app installed?", "a": "No. The code opens the profile URL, which works in a browser and hands off to the app when it is installed."}, {"q": "Is a social QR code free?", "a": "Yes — free in every format, no watermark, no expiry while the profile exists."}],
  related: [{"href": "/vcard-qr-code-generator", "label": "vCard"}, {"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/whatsapp-qr-code-generator", "label": "WhatsApp"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/text-qr-code-generator", "label": "Text"}, {"href": "/event-qr-code-generator", "label": "Event"}],
  reading: ["how-to-design-a-qr-code-that-scans", "do-qr-codes-expire"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
