import type { MetadataRoute } from "next";
import { resolvedSiteUrl } from "@/lib/seo/metadata";

const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${resolvedSiteUrl}/sitemap.xml`,
    host: resolvedSiteUrl,
  };
}
