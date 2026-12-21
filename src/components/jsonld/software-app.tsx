import { siteUrl } from "@/lib/site";

/**
 * `SoftwareApplication` structured data for the generator.
 *
 * This is the shape answer engines quote when someone asks "is there a free QR
 * code generator": a named application, its category, and an offer of 0.
 *
 * Deliberately absent: `aggregateRating` and `review`. We have no attributable
 * reviews, and inventing them is both a Google policy violation and a lie.
 */
export default function SoftwareAppJsonLd() {
  const url = siteUrl();
  const json = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "EasyQR",
    url: `${url}/`,
    applicationCategory: "DesignApplication",
    applicationSubCategory: "QR code generator",
    operatingSystem: "Any — runs in a web browser",
    browserRequirements: "Requires JavaScript. No account or installation.",
    description:
      "Free QR code generator for links, Wi-Fi, vCards, WhatsApp, SMS, email, phone, location, social profiles, events and payments. Codes are drawn in the browser and never uploaded.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      description: "Free forever. No account, no watermark, no scan limit, no expiry.",
    },
    featureList: [
      "12 QR code types",
      "PNG up to 4000px, SVG, JPG and print-ready PDF export",
      "Custom colours, shapes, gradients, logo and frame",
      "Live contrast check before printing",
      "Bulk generation from a CSV, zipped in the browser",
      "Runs entirely client-side — nothing is uploaded",
    ],
    isAccessibleForFree: true,
    inLanguage: "en",
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />;
}
