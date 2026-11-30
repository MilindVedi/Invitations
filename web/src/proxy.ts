import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { siteSlugForHost } from "@/lib/hosts";
import { pathOnly, serverLog, serverLogOnce } from "@/lib/server/log";

/**
 * Two jobs, both at the edge of every request (Next 16 "proxy", formerly
 * middleware):
 *
 * 1. `/api/*` → the NestJS backend, exactly as JSMF's frontends do it. The
 *    backend is a private Cloud Run service; this attaches the web service's
 *    Google identity token in `X-Serverless-Authorization` (leaving
 *    `Authorization` free for the user's own JWT), and refuses
 *    `/api/internal/*` so nobody can trigger scheduler jobs through it.
 *
 * 2. `<slug>.welcomeme.in/` → the published site page `/s/<slug>`. One
 *    deployment serves the marketing site, the dashboard and every customer
 *    site. Needs the original Host header, which a global external load
 *    balancer preserves and Firebase Hosting does NOT (it rewrites Host to the
 *    .run.app name) — see docs/gcp/02-deployment-guide.md, "Wildcard subdomains".
 *    Path URLs (`welcomeme.in/s/<slug>`) work everywhere, including behind
 *    Firebase, so they are the fallback until wildcard DNS is live.
 */

/** Must match VIA_FRONTEND_HEADER in backend/src/common/guards/internal-only.guard.ts. */
const VIA_FRONTEND_HEADER = "x-welcomeme-via-frontend";

let cachedToken: { token: string; expiry: number } | null = null;

/** A Google ID token from the metadata server. Null off GCP (local dev). */
async function getGoogleIdToken(audience: string): Promise<string | null> {
  if (cachedToken && Date.now() < cachedToken.expiry) return cachedToken.token;
  try {
    const url = `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${encodeURIComponent(audience)}`;
    const res = await fetch(url, { headers: { "Metadata-Flavor": "Google" } });
    if (!res.ok) {
      serverLogOnce("idtoken-status", "WARNING", "web.id_token_unavailable", { where: "proxy", status: res.status });
      return null;
    }
    const token = await res.text();
    // Tokens live ~60 minutes; refresh 5 early.
    cachedToken = { token, expiry: Date.now() + 55 * 60 * 1000 };
    return token;
  } catch {
    // Expected off GCP (local development); on Cloud Run the API would refuse the request.
    serverLogOnce("idtoken-network", "WARNING", "web.id_token_unavailable", { where: "proxy", reason: "metadata server unreachable" });
    return null;
  }
}

/** Decoded and slash-collapsed first, so `/api//internal` or `/api/%69nternal` cannot slip past. */
function isInternalPath(pathname: string): boolean {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  return /^\/api\/internal(\/|$)/i.test(path.replace(/\/{2,}/g, "/"));
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isInternalPath(pathname)) {
    // Someone probing for the scheduler endpoints through the public site.
    serverLog("WARNING", "web.internal_path_refused", { method: request.method, path: pathOnly(pathname) });
    return new NextResponse("Not Found", { status: 404 });
  }

  if (pathname.startsWith("/api/")) {
    const backendOrigin = (process.env.BACKEND_API_URL || "http://localhost:4100")
      .replace(/\/api\/?$/, "")
      .replace(/\/+$/, "");

    const headers = new Headers(request.headers);
    headers.set(VIA_FRONTEND_HEADER, "1");
    const idToken = await getGoogleIdToken(backendOrigin);
    if (idToken) headers.set("X-Serverless-Authorization", `Bearer ${idToken}`);

    return NextResponse.rewrite(`${backendOrigin}${pathname}${search}`, { request: { headers } });
  }

  const slug = siteSlugForHost(request.headers.get("host"), process.env.ROOT_DOMAIN);
  if (slug) {
    // Only the root of a customer subdomain is a page; everything else there
    // (except /api and Next's own assets, excluded by the matcher) is a 404.
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? `/s/${slug}` : `/s/${slug}/__not-found`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except Next's static assets and image optimiser.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt).*)"],
};
