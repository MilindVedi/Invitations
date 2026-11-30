import { pathOnly, serverLog, serverLogOnce } from "@/lib/server/log";

/**
 * Server-side calls to the backend, for server components (the published site
 * page and its link-preview metadata). The browser goes through src/proxy.ts;
 * the server cannot, so it attaches the same service-to-service ID token
 * itself — the backend is a private Cloud Run service. As in JSMF main-web's
 * lib/server/legal.ts.
 */

function backendOrigin(): string {
  const raw = process.env.BACKEND_API_URL || "http://localhost:4100";
  return raw.replace(/\/api\/?$/, "").replace(/\/+$/, "");
}

let cachedToken: { token: string; expiry: number } | null = null;

async function getGoogleIdToken(audience: string): Promise<string | null> {
  if (cachedToken && Date.now() < cachedToken.expiry) return cachedToken.token;
  try {
    const url = `http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/identity?audience=${encodeURIComponent(audience)}`;
    const res = await fetch(url, { headers: { "Metadata-Flavor": "Google" } });
    if (!res.ok) {
      serverLogOnce("idtoken-status", "WARNING", "web.id_token_unavailable", { status: res.status });
      return null;
    }
    const token = await res.text();
    cachedToken = { token, expiry: Date.now() + 55 * 60 * 1000 };
    return token;
  } catch {
    // Expected off GCP (local development); on Cloud Run it means the backend call will be refused.
    serverLogOnce("idtoken-network", "WARNING", "web.id_token_unavailable", { reason: "metadata server unreachable" });
    return null;
  }
}

export type BackendResult<T> = { ok: true; data: T } | { ok: false; status: number };

/**
 * `revalidate` (seconds) caches the response across requests in Next's data
 * cache; omit it to always fetch fresh. Published sites must be fresh: the
 * trial can end, a payment can activate, or the owner can republish at any
 * moment, and a cached answer would show the old state.
 */
export async function backendGet<T>(path: string, options: { revalidate?: number } = {}): Promise<BackendResult<T>> {
  const origin = backendOrigin();
  const started = Date.now();
  try {
    const token = await getGoogleIdToken(origin);
    const response = await fetch(`${origin}/api${path}`, {
      headers: {
        "x-welcomeme-via-frontend": "1",
        ...(token ? { "X-Serverless-Authorization": `Bearer ${token}` } : {}),
      },
      ...(options.revalidate !== undefined ? { next: { revalidate: options.revalidate } } : { cache: "no-store" as const }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      // A 404 is an ordinary answer (an unknown slug); anything else is worth a line.
      if (response.status !== 404) {
        serverLog(response.status >= 500 ? "ERROR" : "WARNING", "web.backend_call_failed", {
          path: pathOnly(path),
          status: response.status,
          durationMs: Date.now() - started,
        });
      }
      return { ok: false, status: response.status };
    }
    return { ok: true, data: (await response.json()) as T };
  } catch (cause) {
    serverLog("ERROR", "web.backend_call_failed", {
      path: pathOnly(path),
      status: 503,
      reason: cause instanceof Error && cause.name === "TimeoutError" ? "timeout" : "network error or invalid response",
      durationMs: Date.now() - started,
    });
    return { ok: false, status: 503 };
  }
}
