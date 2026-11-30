import { redactSecrets } from "@/lib/redact";

/**
 * Tells the API that a visitor's browser hit an error, so it can be found
 * later (`client.error` in the API's logs, grouped in Cloud Error Reporting).
 *
 * Deliberately small: message and stack (cleaned here and again on the
 * server), the page path without its query string, the build, and Next's
 * digest. No user input, no cookies, no tokens, no URL parameters. Sent at
 * most a few times per page load, and never allowed to throw — reporting an
 * error must not become the next error.
 */
const MAX_REPORTS_PER_PAGE_LOAD = 5;
const reported = new Set<string>();

export function reportClientError(error: Error & { digest?: string }, boundary: "page" | "global"): void {
  try {
    const key = `${error.digest ?? ""}|${error.message}`;
    if (reported.has(key) || reported.size >= MAX_REPORTS_PER_PAGE_LOAD) return;
    reported.add(key);

    const body = JSON.stringify({
      message: redactSecrets(`${boundary}: ${error.name}: ${error.message}`, 600),
      stack: error.stack ? redactSecrets(error.stack, 4000) : undefined,
      // pathname only: query strings carry reset and sign-in codes.
      path: window.location.pathname,
      release: process.env.NEXT_PUBLIC_RELEASE,
      digest: error.digest,
    });

    void fetch("/api/client-errors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      // Survives a navigation away from the broken page.
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Reporting is best effort.
  }
}
