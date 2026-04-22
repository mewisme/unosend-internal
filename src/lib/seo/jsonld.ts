import { resolvedSiteUrl } from "@/lib/seo/metadata";

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "UnoSend Mailer",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Internal web application for composing and sending email through the UnoSend API.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    url: resolvedSiteUrl,
  };
}
