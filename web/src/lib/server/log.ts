import { redactSecrets } from "@/lib/redact";

/**
 * Structured server logs for the web service: one JSON object per line on
 * stdout, which Cloud Run turns into filterable entries (`severity`,
 * `jsonPayload.event`) — the same shape the backend writes.
 *
 * What never goes in: tokens, cookies, request or response bodies, query
 * strings, email addresses, guest or owner details. Identifiers (a slug, a
 * status code, a route) and a redacted error message only. Every string field
 * and every error passes through `redactSecrets`.
 */

type Severity = "INFO" | "WARNING" | "ERROR";

const SERVICE = () => ({
  service: process.env.K_SERVICE ?? "welcomeme-web",
  version: process.env.K_REVISION ?? "local",
});

/** The path of a URL or request target, without query string or fragment. */
export function pathOnly(target: string | undefined): string | undefined {
  return target?.split(/[?#]/)[0].slice(0, 300);
}

export function describeError(error: unknown): { name: string; message: string; stack?: string } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: redactSecrets(error.message, 500).replace(/\s+/g, " ").trim(),
      stack: error.stack ? redactSecrets(error.stack, 3000) : undefined,
    };
  }
  return { name: "NonError", message: redactSecrets(String(error), 500).replace(/\s+/g, " ").trim() };
}

export function serverLog(severity: Severity, event: string, fields: Record<string, unknown> = {}, stack?: string): void {
  const entry: Record<string, unknown> = { severity, time: new Date().toISOString(), event };
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    entry[key] = typeof value === "string" ? redactSecrets(value, 500) : value;
  }

  if (severity === "ERROR" && stack) {
    // The shape Cloud Error Reporting groups on: a stack in `message`.
    entry.message = `${String(entry.error ?? event)}\n${stack}`;
    entry["@type"] = "type.googleapis.com/google.devtools.clouderrorreporting.v1beta1.ReportedErrorEvent";
    entry.serviceContext = SERVICE();
    const path = typeof entry.path === "string" ? entry.path : undefined;
    const method = typeof entry.method === "string" ? entry.method : undefined;
    if (path || method) entry.context = { httpRequest: { method, url: path } };
  } else {
    entry.message = `${event} ${Object.entries(fields)
      .filter(([, v]) => v !== undefined && typeof v !== "object")
      .map(([k, v]) => `${k}=${String(v)}`)
      .join(" ")}`.trim();
  }

  try {
    console.log(JSON.stringify(entry));
  } catch {
    console.log(JSON.stringify({ severity: "ERROR", event: "log.unserialisable", from: event }));
  }
}

/** Once per process per key: for conditions that repeat on every request (a missing identity token on a laptop). */
const seen = new Set<string>();
export function serverLogOnce(key: string, severity: Severity, event: string, fields: Record<string, unknown> = {}): void {
  if (seen.has(key)) return;
  seen.add(key);
  serverLog(severity, event, fields);
}
