import type { MetadataRoute } from "next";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in").replace(/\/+$/, "");

/**
 * /sitemap.xml — the platform's public pages, for search engines. Guests'
 * invitations are never listed (they are private and marked noindex), nor are
 * template previews, sign-in or the dashboard.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly") => ({
    url: `${SITE}${path}`,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/create", 0.8, "weekly"),
    page("/contact", 0.4),
    page("/terms", 0.2),
    page("/privacy", 0.2),
    page("/refund-policy", 0.2),
    page("/delivery-policy", 0.2),
  ];
}
