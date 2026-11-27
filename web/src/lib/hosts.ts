/**
 * Subdomains of ROOT_DOMAIN that belong to WelcomeMe itself, never to a
 * customer site. Keep in sync with RESERVED_SLUGS in
 * backend/src/modules/sites/domain/slug.ts (the backend refuses these as
 * slugs, so this list only has to cover hosts the platform itself uses).
 */
const PLATFORM_SUBDOMAINS = new Set(["www", "app", "api", "admin", "static", "assets", "cdn", "mail", "status"]);

/**
 * The customer site a Host header points at, or null when it is the platform
 * itself. `rahul-birthday.welcomeme.com` → `rahul-birthday`;
 * `welcomeme.com`, `www.welcomeme.com`, the `.run.app` name → null.
 *
 * ROOT_DOMAIN is read at runtime (so one image serves every environment):
 * `welcomeme.com` in production, `localhost` locally — Chrome, Edge and
 * Firefox resolve `*.localhost` to 127.0.0.1 with no hosts-file edits.
 */
export function siteSlugForHost(hostHeader: string | null, rootDomain: string | undefined): string | null {
  if (!hostHeader || !rootDomain) return null;

  const host = hostHeader.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  const root = rootDomain.toLowerCase().replace(/:\d+$/, "");
  if (!host.endsWith(`.${root}`)) return null;

  const sub = host.slice(0, -(root.length + 1));
  // One label only: `a.b.welcomeme.com` is not a site.
  if (!sub || sub.includes(".") || PLATFORM_SUBDOMAINS.has(sub)) return null;
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(sub)) return null;
  return sub;
}
