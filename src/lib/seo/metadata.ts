import type { Metadata, Viewport } from "next";

/**
 * Robots / indexing: this tool is meant as an internal sender UI. We default to
 * `noindex, nofollow` so search engines do not surface it. If you intentionally deploy
 * a public marketing page at this origin, set NEXT_PUBLIC_ALLOW_INDEXING=true and
 * adjust these fields.
 */
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

const rawSite = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

function safeSiteUrl(): string {
  try {
    return new URL(rawSite).toString().replace(/\/$/, "");
  } catch {
    return "http://localhost:3000";
  }
}

export const resolvedSiteUrl = safeSiteUrl();

export const siteMetadataBase = new URL(`${resolvedSiteUrl}/`);

export const rootMetadata: Metadata = {
  metadataBase: siteMetadataBase,
  title: {
    default: "UnoSend Mailer",
    template: "%s · UnoSend Mailer",
  },
  description:
    "Internal web app to compose and send email through the UnoSend API with secure server-side sessions.",
  applicationName: "UnoSend Mailer",
  keywords: ["UnoSend", "email", "internal tools", "transactional email", "Next.js"],
  authors: [{ name: "UnoSend Mailer" }],
  creator: "UnoSend Mailer",
  robots: allowIndexing
    ? { index: true, follow: true, googleBot: { index: true, follow: true } }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: resolvedSiteUrl,
    siteName: "UnoSend Mailer",
    title: "UnoSend Mailer",
    description:
      "Compose HTML or React Email templates and send via UnoSend with HttpOnly API key sessions.",
  },
  twitter: {
    card: "summary_large_image",
    title: "UnoSend Mailer",
    description: "Internal UnoSend email composer and sender.",
  },
};

export const rootViewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};
