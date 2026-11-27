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
    if (!res.ok) return null;
    const token = await res.text();
    cachedToken = { token, expiry: Date.now() + 55 * 60 * 1000 };
    return token;
  } catch {
    return null;
  }
}

export type BackendResult<T> = { ok: true; data: T } | { ok: false; status: number };

export async function backendGet<T>(path: string, options: { revalidate?: number } = {}): Promise<BackendResult<T>> {
  const origin = backendOrigin();
  try {
    const token = await getGoogleIdToken(origin);
    const response = await fetch(`${origin}/api${path}`, {
      headers: {
        "x-welcomeme-via-frontend": "1",
        ...(token ? { "X-Serverless-Authorization": `Bearer ${token}` } : {}),
      },
      next: { revalidate: options.revalidate ?? 30 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { ok: false, status: response.status };
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return { ok: false, status: 503 };
  }
}
