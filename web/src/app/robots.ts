import type { MetadataRoute } from "next";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in").replace(/\/+$/, "");

/**
 * /robots.txt — served for welcomeme.in and, because the proxy passes it
 * through untouched, for every invitation subdomain too. Invitations are kept
 * out of search by their own `noindex` tag, not here: a URL blocked in
 * robots.txt is never fetched, so its noindex would never be seen.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/api/", "/auth/", "/test-a-payment", "/forgot-password"],
    },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
