import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Email QR Code Generator — open a pre-filled email",
  description: "Create a free email QR code that opens a pre-addressed email, subject and message included. Scanning starts a draft in the sender’s own mail app.",
  alternates: { canonical: "/email-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Email QR Code Generator — open a pre-filled email", description: "Create a free email QR code that opens a pre-addressed email, subject and message included. Scanning starts a draft in the sender’s own mail app.", url: "/email-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "email",
  path: "/email-qr-code-generator",
  h1: "Email QR code generator",
  intro: "Print one code and the scanner’s mail app opens with your address already filled in — subject and opening lines included. Handy on invoices, packaging and help desks, where “email us” usually means nobody emails anyone.",
  tips: ["Pre-filled subject & message", "Standard mailto links", "Sender’s mail app does the sending"],
  steps: [{"title": "Add the recipient", "body": "Type the email address the draft should go to. EasyQR validates the format before you download, so a missing @ never reaches print."}, {"title": "Write subject and opening lines", "body": "Optional but effective: “Order enquiry — [order number]” as the subject saves the other person a minute, and most will leave your wording untouched."}, {"title": "Test the draft it opens", "body": "Scan with your own phone and confirm the draft opens in your mail app with everything filled in — before anyone else relies on it."}],
  faqs: [{"q": "Does scanning send an email automatically?", "a": "No. It opens a new email draft addressed to you, ready for the sender to finish and press send. Nothing is sent on their behalf."}, {"q": "Why does nothing happen on some phones?", "a": "The device has no mail app or account set up, so there is nowhere for the draft to open. iPhones and most Android phones handle mailto links out of the box; kiosk and locked-down devices may not."}, {"q": "Can people read the email address from the code?", "a": "Yes — it is encoded in the image, readable by any scanner. Only print addresses you are happy to have public, which in this case is usually the point."}, {"q": "Does an email QR code expire?", "a": "No. It is a static code: the mailto link is inside the image itself and works as long as the address exists."}],
  related: [{"href": "/sms-qr-code-generator", "label": "SMS"}, {"href": "/phone-qr-code-generator", "label": "Phone"}, {"href": "/whatsapp-qr-code-generator", "label": "WhatsApp"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}, {"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/text-qr-code-generator", "label": "Text"}],
  reading: ["do-qr-codes-expire", "why-wont-my-qr-code-scan"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
