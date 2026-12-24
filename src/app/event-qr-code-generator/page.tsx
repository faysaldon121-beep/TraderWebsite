import type { Metadata } from "next";
import QrTypePage, { type TypePageConfig } from "@/components/marketing/qr-type-page";

export const metadata: Metadata = {
  title: "Event QR Code Generator — add it to the calendar",
  description: "Create a free event QR code with title, start time, end, location and notes. Scanners that support calendar codes offer to save the event in one tap.",
  alternates: { canonical: "/event-qr-code-generator" },
  openGraph: { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "EasyQR — free QR code generator with live preview" }], title: "Event QR Code Generator — add it to the calendar", description: "Create a free event QR code with title, start time, end, location and notes. Scanners that support calendar codes offer to save the event in one tap.", url: "/event-qr-code-generator" },
};

const config: TypePageConfig = {
  type: "event",
  path: "/event-qr-code-generator",
  h1: "Event QR code generator",
  intro: "Put the invitation in a code. Title, start time, optional end, place and notes are encoded in iCalendar format, and scanning phones that support calendar codes offer to save the event straight away.",
  tips: ["Title, start, optional end & place", "iCalendar format scanners recognise", "Test on a real phone first"],
  steps: [{"title": "Add the title and start time", "body": "Both are required — the title is what someone sees sitting in their calendar. Double-check the date; a QR code cannot apologise for a wrong day."}, {"title": "Add end, location and notes", "body": "Optional, but the location is what gets people there. If the event spans time zones, write the zone into the description, such as “7pm GMT” — the code itself carries local time as entered."}, {"title": "Scan-test on a phone", "body": "Use a phone with a calendar app. You should be offered the event with your details in it. iOS and Android differ here, so test whichever your guests use."}],
  faqs: [{"q": "Will scanning always add the event automatically?", "a": "It depends on the scanner. iPhone’s camera offers to add calendar events from QR codes; Android behaviour varies by camera app, and some simply show the text. That is why the test step matters."}, {"q": "What about time zones?", "a": "The code stores the wall-clock time exactly as you enter it, with no zone attached. Say the zone in the description (“doors 7pm GMT”) so guests in other zones convert it themselves."}, {"q": "Can guests scan it twice and duplicate the event?", "a": "Yes — each scan offers the same event, and calendars happily keep duplicates. It is harmless, just untidy."}, {"q": "Does the code expire after the event?", "a": "No. It still scans and shows the (now past) event. Static codes have no off switch — which is exactly why they cannot be hijacked or held hostage either."}],
  related: [{"href": "/location-qr-code-generator", "label": "Location"}, {"href": "/text-qr-code-generator", "label": "Text"}, {"href": "/email-qr-code-generator", "label": "Email"}, {"href": "/vcard-qr-code-generator", "label": "vCard"}, {"href": "/wifi-qr-code-generator", "label": "Wi-Fi"}, {"href": "/url-qr-code-generator", "label": "URL"}],
  reading: ["why-wont-my-qr-code-scan", "how-to-design-a-qr-code-that-scans"],
};

export default function Page() {
  return <QrTypePage config={config} />;
}
