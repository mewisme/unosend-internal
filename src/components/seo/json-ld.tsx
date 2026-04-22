import { softwareApplicationJsonLd } from "@/lib/seo/jsonld";

export function JsonLd() {
  const payload = softwareApplicationJsonLd();
  return (
    <script
      type="application/ld+json"
      // Safe: static structured data only, no user or session content.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
