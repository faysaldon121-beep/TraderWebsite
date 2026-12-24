import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Wi-Fi QR Code Generator \u2014 let guests connect instantly",
  description: "Create a free Wi-Fi QR code guests can scan to join your network without typing a password. Supports WPA/WPA2/WPA3, WEP and hidden networks.",
  alternates: { canonical: "/wifi-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Wi-Fi QR Code Generator \u2014 let guests connect instantly", description: "Create a free Wi-Fi QR code guests can scan to join your network without typing a password. Supports WPA/WPA2/WPA3, WEP and hidden networks.", url: "/wifi-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "wifi",
  path: "/wifi-qr-code-generator",
  h1: "Wi-Fi QR code generator",
  intro: "Print one code and guests join the network with a single tap \u2014 no spelling out a 24-character password. Works with iPhone and Android cameras out of the box.",
  tips: ["WPA, WEP and open networks", "Hidden SSID support", "No app for guests"],
  steps: [{"title": "Enter the network name", "body": "Type the SSID exactly as it appears on the router \u2014 case and spaces matter. If the network is hidden, switch the hidden option to Yes."}, {"title": "Add the password", "body": "Choose the encryption type your router uses (WPA/WPA2/WPA3 is the default). Leave the password blank only for genuinely open networks."}, {"title": "Scan to test", "body": "Generate and scan with your own phone before printing. Put the code where guests can reach it \u2014 lobby, table tent or guest-room card."}],
  faqs: [{"q": "Is it safe to share Wi-Fi this way?", "a": "The password is embedded in the QR image, so anyone who can see the code can join. Treat printed codes like the password itself: place them where only guests can see them, and change the password if a code leaks."}, {"q": "Does the Wi-Fi QR code expire?", "a": "No. Static Wi-Fi codes are encoded directly in the image and work indefinitely, even offline \u2014 no server is involved."}, {"q": "Why does my iPhone show the network name but not connect?", "a": "Usually a mismatched SSID or encryption type. Re-check for trailing spaces in the SSID and confirm the router is using WPA2 rather than an enterprise (802.1X) mode, which QR codes cannot carry."}, {"q": "Can I hide the password in the printed design?", "a": "Yes \u2014 the code hides the characters visually, but scanners recover them. That is convenient, not secret. Avoid printing Wi-Fi codes in public street-facing spots."}],
  related: [
    { href: "/url-qr-code-generator", label: "URL" },
    { href: "/text-qr-code-generator", label: "Text" },
    { href: "/location-qr-code-generator", label: "Location" },
    { href: "/event-qr-code-generator", label: "Event" },
    { href: "/vcard-qr-code-generator", label: "vCard" },
    { href: "/payment-qr-code-generator", label: "Payment" },
  ],
  reading: ["why-wont-my-qr-code-scan", "how-to-design-a-qr-code-that-scans"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
