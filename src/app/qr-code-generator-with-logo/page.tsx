import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "QR Code Generator with Logo — put your logo in the middle",
  description: "Create a free QR code with your logo in the middle. PNG, JPG or SVG logos, error correction raised to H automatically, downloads up to 4000px and SVG.",
  alternates: { canonical: "/qr-code-generator-with-logo" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "QR Code Generator with Logo — put your logo in the middle", description: "Create a free QR code with your logo in the middle. PNG, JPG or SVG logos, error correction raised to H automatically, downloads up to 4000px and SVG.", url: "/qr-code-generator-with-logo" },
};

const config: TypePageConfig = {
  type: "url",
  path: "/qr-code-generator-with-logo",
  h1: "QR code generator with logo",
  intro: "A logo in the centre turns a generic pattern into your pattern — and trust helps people scan. Upload a PNG, JPG or SVG logo, and EasyQR raises error correction to the highest level automatically so the code keeps scanning around it.",
  tips: ["PNG, JPG or SVG logo", "Error correction rises to H", "Logo never leaves your browser"],
  steps: [{"title": "Enter your content", "body": "Start with any QR type in the editor — link, Wi-Fi, vCard or any other. The logo goes in the centre of whichever code you build."}, {"title": "Upload the logo, keep it modest", "body": "Smaller is safer: the centre logo hides modules, and error correction H tolerates up to roughly 30% damage including it. We set H for you the moment a logo is added. Clear dots behind the logo is on by default."}, {"title": "Download SVG and test-scan", "body": "SVG keeps the logo crisp at any print size. Scan the printed result from arm’s length and in poor light — balcony-lighting honesty beats studio tests."}],
  faqs: [{"q": "Will a logo break my QR code?", "a": "Not by itself. QR error correction H can recover up to about 30% of missing modules, which is what makes a centre logo possible. Keep the logo modest, keep the surrounding quiet zone plain, and test-scan before a large print run."}, {"q": "Which logo format scans best?", "a": "SVG is sharpest and scales losslessly. PNG with transparency works well. Busy photographs and low-contrast JPGs are the worst choice — the logo is decoration, the pattern around it does the work."}, {"q": "Is my logo uploaded anywhere?", "a": "No. It is read locally in your browser and drawn into the file on your device. Nothing about your logo or your content is sent to a server to make a static code."}, {"q": "Can I use the result commercially?", "a": "Yes. Whatever you generate is yours to print and sell. No watermark is added over your logo, and no attribution is required."}],
  related: [{"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/wifi-qr-code-generator", "label": "Wi-Fi"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}, {"href": "/whatsapp-qr-code-generator", "label": "WhatsApp"}, {"href": "/social-qr-code-generator", "label": "Social media"}, {"href": "/event-qr-code-generator", "label": "Event"}],
  reading: ["how-to-design-a-qr-code-that-scans", "why-wont-my-qr-code-scan"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
