import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Text QR Code Generator — encode any plain text",
  description: "Create a free text QR code for plain text, notes, serial numbers or instructions. Scanning shows the exact words — no link, account or expiry involved.",
  alternates: { canonical: "/text-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Text QR Code Generator — encode any plain text", description: "Create a free text QR code for plain text, notes, serial numbers or instructions. Scanning shows the exact words — no link, account or expiry involved.", url: "/text-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "text",
  path: "/text-qr-code-generator",
  h1: "Text QR code generator",
  intro: "The simplest QR code there is: whatever text you type is what a scanner shows. Use it for serial numbers, asset tags, error codes, short instructions — anything that should be readable word-for-word, with no website in between.",
  tips: ["Any plain text, including URLs", "Displays text — no redirect", "Generated and read offline"],
  steps: [{"title": "Type or paste the text", "body": "Anything goes in: a note, a serial number, Wi-Fi’s less-friendly cousin. Shorter text makes a less dense code that scans faster at small sizes, so trim filler words first."}, {"title": "Check the preview", "body": "The pattern grows denser as text is added. If it starts to look busy, shorten the text or plan to print it larger — the preview updates as you type."}, {"title": "Download and scan-test", "body": "Save as PNG or SVG and scan the printed result with a phone. If your text happens to be a web address, most scanners will offer to open it as a bonus."}],
  faqs: [{"q": "What does scanning a text QR code do?", "a": "The scanner displays your exact text. If the text is a URL, many phone cameras offer to open it in the browser as well; plain words are simply shown."}, {"q": "How much text fits?", "a": "In theory up to about 2,900 bytes of text at the lowest error correction, and far less at the safer settings. In practice, treat a few hundred characters as the comfortable limit for a code people can scan easily."}, {"q": "Is a text QR code free?", "a": "Yes, every format — PNG, JPG, SVG and PDF — is free with no watermark, and the code never expires because the text lives inside the image."}, {"q": "Can I hide private text in a QR code?", "a": "No — anyone who scans it can read it. A QR code is print, not encryption. Never encode passwords or personal details you would not write on a poster."}],
  related: [{"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/sms-qr-code-generator", "label": "SMS"}, {"href": "/phone-qr-code-generator", "label": "Phone"}, {"href": "/location-qr-code-generator", "label": "Location"}, {"href": "/payment-qr-code-generator", "label": "Payment"}],
  reading: ["why-wont-my-qr-code-scan", "how-to-design-a-qr-code-that-scans"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
