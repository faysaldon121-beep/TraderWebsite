import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

/**
 * Business-card intent (9.9K searches/mo, KD 19 in our measured data) is
 * distinct from the vCard type page: people arriving here want the physical
 * artefact — what to print, how big, on what — not the payload format.
 * Same vCard generator underneath, different job to be done.
 */
const TITLE = "QR Code for Business Cards — save the contact in one scan";
const DESC =
  "Add a QR code to your business card, name badge or email signature that saves your contact details in one scan. Free vCard code, sized for print.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/qr-code-business-card" },
  openGraph: {
    title: TITLE,
    description: DESC,
    url: "/qr-code-business-card",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }],
  },
};

const config: TypePageConfig = {
  type: "vcard",
  path: "/qr-code-business-card",
  h1: "QR code for business cards",
  intro: "Paper cards get lost in pockets; a code on the back of one becomes a saved contact before the conversation ends. Name, phone, email, company and website — scanned once, stored forever, and it never expires.",
  tips: ["Standard vCard — saves to contacts", "Print at 20mm or larger", "Works on badges and signatures too"],
  steps: [
    {
      title: "Put only what a contact needs",
      body: "Name is required; add phone, email, company and website. Every extra field makes the pattern denser and harder to scan at card size — a business card is not a résumé, so leave the biography off.",
    },
    {
      title: "Print it big enough to scan",
      body: "Aim for at least 20mm square on the finished card, with a plain quiet zone around it. Below that, ordinary phones start to struggle at arm\u2019s length. Keep the background light and the modules dark — the editor\u2019s contrast check will warn you.",
    },
    {
      title: "Test the exact print",
      body: "Print one proof card on your real stock and scan it with a phone held the way a stranger would hold theirs. Matte stock scans more reliably than gloss under event lighting; if the card is glossy, check it under bright light too.",
    },
  ],
  faqs: [
    {
      q: "What should a business-card QR code contain?",
      a: "A vCard: your name, phone, email, company, website and address if you want it saved. That is what phones offer to add straight into contacts. Keep it to the details you actually want saved — density is the enemy at small print sizes.",
    },
    {
      q: "How big should the code be on the card?",
      a: "At least 20mm square including its quiet zone, larger if your details run long. There is no benefit to a tiny code: bigger scans faster and from further away. On an 85×55mm card, that leaves room for your name and logo beside it.",
    },
    {
      q: "vCard code or a link to my profile page?",
      a: "A vCard saves the contact directly, even offline, and never depends on a website staying up. A URL code is less dense (shorter data) and can point at a richer profile — but then the profile page becomes something you must maintain forever. For a card you hand out for years, the vCard is the safer default.",
    },
    {
      q: "Does a business-card QR code expire?",
      a: "No. The contact details are encoded in the image itself, so the card you printed in 2026 still saves correctly in 2036 — provided the phone number on it is still yours. The one thing that dates a card is changing your details, not the code.",
    },
    {
      q: "Can I use the same code on a badge or email signature?",
      a: "Yes — the generator exports PNG, SVG, JPG and PDF, so the same code works printed on a conference badge, stamped on an invoice, or embedded in an email signature. Generate once; reuse everywhere the same contact details apply.",
    },
  ],
  related: [
    { href: "/vcard-qr-code-generator", label: "vCard" },
    { href: "/url-qr-code-generator", label: "URL" },
    { href: "/social-qr-code-generator", label: "Social media" },
    { href: "/whatsapp-qr-code-generator", label: "WhatsApp" },
    { href: "/email-qr-code-generator", label: "Email" },
    { href: "/event-qr-code-generator", label: "Event" },
  ],
  reading: ["how-to-design-a-qr-code-that-scans", "why-wont-my-qr-code-scan"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
