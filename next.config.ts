import type { NextConfig } from "next";

/**
 * PWA / service worker: intentionally not enabled. This app uses HttpOnly session cookies
 * and handles email content; caching HTML or API responses via a service worker adds
 * stale-shell and accidental sensitive-cache risk with little benefit for an online-only
 * internal sender. Revisit only with an explicit asset-only caching strategy.
 */
const nextConfig: NextConfig = {
  /* config options here */
};

export default nextConfig;
