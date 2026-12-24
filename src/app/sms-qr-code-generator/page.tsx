import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "SMS QR Code Generator — pre-filled text message",
  description: "Create a free SMS QR code with the number and message already written. Scanning opens the messenger app with the text ready to send — no typing needed.",
  alternates: { canonical: "/sms-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "SMS QR Code Generator — pre-filled text message", description: "Create a free SMS QR code with the number and message already written. Scanning opens the messenger app with the text ready to send — no typing needed.", url: "/sms-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "sms",
  path: "/sms-qr-code-generator",
  h1: "SMS QR code generator",
  intro: "Like the phone code, but with the first message already written. Scanning opens the messenger app addressed to your number, text filled in, awaiting one tap on send.",
  tips: ["Pre-filled message included", "Works without WhatsApp", "Recipient confirms before sending"],
  steps: [{"title": "Add the number and country code", "body": "Recipient first: your number, in international format. The code can only address whoever you type here, so check it digit by digit."}, {"title": "Write the opening message", "body": "Keep it short and useful — “Hi, I’d like to book a table for two tonight.” The sender can edit it, so write something they would plausibly send."}, {"title": "Scan-test the draft", "body": "Your own phone should open the messenger with number and message in place. Nothing sends until someone taps send."}],
  faqs: [{"q": "SMS or WhatsApp — which should I use?", "a": "WhatsApp codes open a WhatsApp chat and need the recipient to have WhatsApp. SMS works on every phone with no account at all, which suits one-off messages, delivery updates and anyone who avoids WhatsApp."}, {"q": "Does it send the message automatically?", "a": "No. It prepares a draft in the messaging app. The sender reviews it and presses send themselves — and may be charged by their carrier as normal."}, {"q": "How long can the pre-filled message be?", "a": "A typical SMS segment is 160 characters; longer messages split into multiple segments on most carriers, which can cost more. One or two short sentences is the sweet spot."}, {"q": "Does an SMS QR code expire?", "a": "No. The number and text are encoded in the image itself, so it works indefinitely — until you change the number, of course."}],
  related: [{"href": "/phone-qr-code-generator", "label": "Phone"}, {"href": "/whatsapp-qr-code-generator", "label": "WhatsApp"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/text-qr-code-generator", "label": "Text"}, {"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}],
  reading: ["do-qr-codes-expire", "why-wont-my-qr-code-scan"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
