import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "WhatsApp QR Code Generator \u2014 chat without saving a number",
  description: "Make a free WhatsApp QR code that opens a chat with your business, with an optional pre-filled message. No app needed to create it.",
  alternates: { canonical: "/whatsapp-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "WhatsApp QR Code Generator \u2014 chat without saving a number", description: "Make a free WhatsApp QR code that opens a chat with your business, with an optional pre-filled message. No app needed to create it.", url: "/whatsapp-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "whatsapp",
  path: "/whatsapp-qr-code-generator",
  h1: "WhatsApp QR code generator",
  intro: "Customers scan, WhatsApp opens, and a chat with your business is already started \u2014 no need to save the number first. Add a pre-filled message to qualify leads before the first reply.",
  tips: ["Uses official wa.me links", "Pre-filled messages", "Country code required"],
  steps: [{"title": "Add your number with country code", "body": "Digits only \u2014 for example +92 300 1234567. A missing country code is the most common reason a WhatsApp code opens the wrong chat."}, {"title": "Write the opening message", "body": "Keep it short and useful: \u201cHi, I\u2019d like a quote for\u2026\u201d. The customer can edit it before sending, so treat it as a prompt, not a trap."}, {"title": "Download and share", "body": "Put the code on packaging inserts, shop windows, invoices and social posts. Any phone with WhatsApp installed resolves a wa.me link automatically."}],
  faqs: [{"q": "Do I need a WhatsApp Business account?", "a": "No. The QR code opens a normal chat with any WhatsApp number using the official wa.me link format. A Business profile simply adds a catalogue and labels."}, {"q": "Why does the code open a blank chat?", "a": "The number was probably saved without a country code, or the recipient has no WhatsApp account on that number."}, {"q": "Can I track how many people scanned it?", "a": "Use a dynamic QR code: the scan is counted before redirecting to WhatsApp, giving you country, device and daily totals."}, {"q": "Is this an official WhatsApp feature?", "a": "No. EasyQR builds a standard wa.me link \u2014 the same format WhatsApp uses for click-to-chat links. EasyQR is not affiliated with WhatsApp or Meta."}],
  related: [
    { href: "/phone-qr-code-generator", label: "Phone" },
    { href: "/sms-qr-code-generator", label: "SMS" },
    { href: "/vcard-qr-code-generator", label: "vCard" },
    { href: "/social-qr-code-generator", label: "Social media" },
    { href: "/url-qr-code-generator", label: "URL" },
    { href: "/email-qr-code-generator", label: "Email" },
  ],
  reading: ["why-wont-my-qr-code-scan", "how-to-design-a-qr-code-that-scans"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
