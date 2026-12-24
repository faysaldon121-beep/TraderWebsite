import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Payment QR Code Generator — Bitcoin, crypto & payment links",
  description: "Create a free payment QR code for Bitcoin, Ethereum, Solana or Litecoin addresses and payment links. Supports bc1 addresses — verify them before you print.",
  alternates: { canonical: "/payment-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Payment QR Code Generator — Bitcoin, crypto & payment links", description: "Create a free payment QR code for Bitcoin, Ethereum, Solana or Litecoin addresses and payment links. Supports bc1 addresses — verify them before you print.", url: "/payment-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "payment",
  path: "/payment-qr-code-generator",
  h1: "Payment QR code generator",
  intro: "A receive address, made scannable. Paste a Bitcoin, Ethereum, Solana or Litecoin address — or a full payment page link — and scanning opens it in a wallet or browser, ready to pay.",
  tips: ["Bitcoin, Ethereum, Solana, Litecoin", "bc1 SegWit & Taproot supported", "Verify every character before printing"],
  steps: [{"title": "Paste the address from your wallet", "body": "Use the wallet’s own receive screen and copy, never retype. For raw addresses choose the coin — EasyQR adds the right prefix. A full bitcoin: URI or https payment link works as pasted."}, {"title": "Select the coin for raw addresses", "body": "Only needed when you paste a bare address. If you paste a complete URI or link, it is encoded exactly as written and the coin selector is ignored."}, {"title": "Test-scan and compare characters", "body": "Scan the downloaded code with a wallet and check the address it shows character by character against the original — especially the first and last few."}],
  faqs: [{"q": "Which address formats are supported?", "a": "Bitcoin legacy (1…/3…), SegWit and Taproot (bc1q…/bc1p…), Litecoin (L…/M…/ltc1…), Ethereum (0x…) and Solana base58 addresses, plus full URIs and https payment links."}, {"q": "Does scanning send a payment?", "a": "No. It opens the wallet or payment page with the address filled in. Any amount is whatever the payer enters — raw addresses here carry no amount — and EasyQR never touches funds."}, {"q": "What if one character is wrong?", "a": "Crypto payments are effectively irreversible: a typo can send money to an address nobody controls. That is why the test-scan step exists. Print nothing until a wallet shows you the exact same string."}, {"q": "Is a payment QR code free?", "a": "Yes. Creating and scanning it costs nothing and never expires. Network fees, if any, are set by the payer’s wallet, not by EasyQR."}],
  related: [{"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/wifi-qr-code-generator", "label": "Wi-Fi"}, {"href": "/text-qr-code-generator", "label": "Text"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/phone-qr-code-generator", "label": "Phone"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}],
  reading: ["why-wont-my-qr-code-scan", "how-to-design-a-qr-code-that-scans"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
