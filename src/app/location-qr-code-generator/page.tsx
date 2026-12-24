import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Location QR Code Generator — pin a place on the map",
  description: "Create a free location QR code from an address or coordinates. Scanning opens the place in the phone’s maps app — for venues, deliveries and invites.",
  alternates: { canonical: "/location-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Location QR Code Generator — pin a place on the map", description: "Create a free location QR code from an address or coordinates. Scanning opens the place in the phone’s maps app — for venues, deliveries and invites.", url: "/location-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "location",
  path: "/location-qr-code-generator",
  h1: "Location QR code generator",
  intro: "Print a place, skip the directions paragraph. Enter an address or a pair of coordinates and scanning opens that spot in the phone’s maps app, ready to navigate to.",
  tips: ["Address or lat,lng coordinates", "Opens in the phone’s maps app", "No account needed to scan"],
  steps: [{"title": "Enter the address or coordinates", "body": "Write the address the way it appears on maps, or paste latitude,longitude such as 24.8607,67.0011. Coordinates pin the exact spot; a street address pins the building maps knows."}, {"title": "Disambiguate if needed", "body": "Common names (“Main Street”, “The Bakery”) exist in every town. Add the city or postcode so the pin lands where you meant."}, {"title": "Scan-test the destination", "body": "Open the result on your phone and confirm the map pin is the right building, entrance or field — especially for rural or newly built places."}],
  faqs: [{"q": "What happens when someone scans it?", "a": "Their maps app opens on your place, ready for directions. EasyQR encodes a maps search link for addresses, or a geo: link when you enter raw coordinates."}, {"q": "Which format is more reliable?", "a": "A full street address works everywhere. Coordinates are exact but geo: handling varies slightly between Android phones, so test on both platforms if visitors use both."}, {"q": "Will the place ever be wrong later?", "a": "The code itself never changes, but maps data does: businesses move and are renamed. A coordinate pin stays put; a name-based address can drift if the place changes its name."}, {"q": "Is a location QR code free?", "a": "Yes, and static — it never expires and has no scan limit, because the destination is inside the image."}],
  related: [{"href": "/url-qr-code-generator", "label": "URL"}, {"href": "/wifi-qr-code-generator", "label": "Wi-Fi"}, {"href": "/event-qr-code-generator", "label": "Event"}, {"href": "/text-qr-code-generator", "label": "Text"}, {"href": "/social-qr-code-generator", "label": "Social media"}, {"href": "/payment-qr-code-generator", "label": "Payment"}],
  reading: ["how-to-design-a-qr-code-that-scans", "why-wont-my-qr-code-scan"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
