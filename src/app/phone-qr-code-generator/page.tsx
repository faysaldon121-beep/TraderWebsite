import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Phone QR Code Generator — scan to call the number",
  description: "Create a free phone QR code that dials your number when scanned. Standard tel: links with country-code support — no app or account needed to make one.",
  alternates: { canonical: "/phone-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Phone QR Code Generator — scan to call the number", description: "Create a free phone QR code that dials your number when scanned. Standard tel: links with country-code support — no app or account needed to make one.", url: "/phone-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "phone",
  path: "/phone-qr-code-generator",
  h1: "Phone QR code generator",
  intro: "One scan and the phone is dialling. It is the fastest way to put a callback number on a poster, van, invoice or menu without asking anyone to squint and copy digits correctly.",
  tips: ["Standard tel: links", "Country code recommended", "Scanner confirms before dialling"],
  steps: [{"title": "Enter the number with country code", "body": "Use the full international form, such as +92 300 1234567. Without a country code, a scan from another country dials the wrong number or none at all."}, {"title": "Keep the formatting simple", "body": "Spaces and dashes are fine and easy to read back. What matters is the digits themselves — one wrong digit is a wrong stranger’s phone."}, {"title": "Scan-test before printing", "body": "Open your camera app and scan the preview. The number should appear ready to call; check every digit against the real number."}],
  faqs: [{"q": "Does it dial automatically when scanned?", "a": "Most phones show the number and ask for confirmation rather than calling immediately — iPhone always does. A few Android scanners dial straight away, which is worth knowing before you test by scanning your own code."}, {"q": "Why include the + and country code?", "a": "A local number only works where it is local. +44, +1 or +92 at the front makes the same printed code dial correctly from anywhere in the world."}, {"q": "Is a phone QR code free?", "a": "Yes — free to create in every download format, no watermark, and it never expires or counts scans."}, {"q": "Should I print my personal number like this?", "a": "Scanners can read it just like a printed number, so only print numbers you already publish. For staff rotas, prefer a single business number people can reach you on."}],
  related: [{"href": "/sms-qr-code-generator", "label": "SMS"}, {"href": "/whatsapp-qr-code-generator", "label": "WhatsApp"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}, {"href": "/payment-qr-code-generator", "label": "Payment"}, {"href": "/url-qr-code-generator", "label": "URL"}],
  reading: ["why-wont-my-qr-code-scan", "do-qr-codes-expire"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
