import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "vCard QR Code Generator \u2014 a digital business card in one scan",
  description: "Create a free vCard QR code with your name, phone, email, company and website. Scanning adds you straight to the phone\u2019s contacts.",
  alternates: { canonical: "/vcard-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "vCard QR Code Generator \u2014 a digital business card in one scan", description: "Create a free vCard QR code with your name, phone, email, company and website. Scanning adds you straight to the phone\u2019s contacts.", url: "/vcard-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "vcard",
  path: "/vcard-qr-code-generator",
  h1: "vCard QR code generator",
  intro: "Instead of a paper card that gets lost, hand over a code that adds your full contact record to someone\u2019s phone in one scan \u2014 name, number, email, company, address and website.",
  tips: ["Standard vCard 3.0", "Works offline", "Add your logo in the centre"],
  steps: [{"title": "Fill in your details", "body": "Name is required; everything else is optional. Use an international phone format such as +92 300 1234567 so the number dials correctly abroad."}, {"title": "Upload a headshot or logo", "body": "A small centre logo makes the card recognisably yours. We raise error correction automatically so the code still scans."}, {"title": "Download and place it", "body": "Put the code on the back of a business card, in an email signature or on a conference badge. SVG keeps it sharp at any size."}],
  faqs: [{"q": "What does scanning a vCard QR code do?", "a": "Phones recognise the vCard payload and offer to add the contact. iOS and Android both prompt with the name, numbers and email pre-filled."}, {"q": "How much information fits?", "a": "Comfortably a full contact record \u2014 name, two phone numbers, email, company, address and URL. Very long notes make the pattern denser and harder to scan at small sizes."}, {"q": "Is a vCard QR code free?", "a": "Yes, and it never expires because the contact data lives inside the image."}, {"q": "Can I edit my details after printing?", "a": "Not on a static code. If your details change often, encode a dynamic link to your profile page instead \u2014 that way the printed card keeps working."}],
  related: [
    { href: "/social-qr-code-generator", label: "Social media" },
    { href: "/email-qr-code-generator", label: "Email" },
    { href: "/phone-qr-code-generator", label: "Phone" },
    { href: "/url-qr-code-generator", label: "URL" },
    { href: "/whatsapp-qr-code-generator", label: "WhatsApp" },
    { href: "/event-qr-code-generator", label: "Event" },
    { href: "/qr-code-business-card", label: "Business card" },
  ],
  reading: ["why-wont-my-qr-code-scan", "do-qr-codes-expire"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
