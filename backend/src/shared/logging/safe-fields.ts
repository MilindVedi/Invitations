/**
 * Pure helpers for building log fields that describe a change without
 * repeating it. A log line may say *which* parts of an invitation changed; it
 * must never carry what the owner typed.
 */

/** JSON with object keys sorted, so two equal values compare equal whatever order a database returned them in. */
export function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      return Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)));
    }
    return v;
  });
}

/** The top-level keys whose value differs between two objects (key names only, never values). */
export function changedKeys(before: unknown, after: unknown): string[] {
  const a = (before ?? {}) as Record<string, unknown>;
  const b = (after ?? {}) as Record<string, unknown>;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].filter((key) => stableStringify(a[key]) !== stableStringify(b[key])).sort();
}

/**
 * Validation issues are `path: message`, and a message can quote the value
 * that failed ("received 'x'"). Only the path is safe to log.
 */
export function issuePaths(issues: readonly string[]): string[] {
  return issues.map((issue) => {
    const at = issue.indexOf(': ');
    return (at === -1 ? issue : issue.slice(0, at)).slice(0, 80);
  });
}

/** An error's message as a short, single-line, secret-free string for a log field. */
export function errorSummary(cause: unknown, redact: (text: string) => string, max = 300): string {
  const text = cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause);
  return redact(text).replace(/\s+/g, ' ').slice(0, max);
}

/**
 * A sweep's return value, reduced to what is safe and small enough for a log
 * line: top-level numbers, booleans and short strings only. Anything nested
 * (a list of rows, a payload) is dropped rather than risk writing content.
 */
export function summariseSweepResult(result: unknown): Record<string, number | boolean | string> | undefined {
  if (result === null || typeof result !== 'object' || Array.isArray(result)) return undefined;
  const out: Record<string, number | boolean | string> = {};
  for (const [key, value] of Object.entries(result as Record<string, unknown>).slice(0, 20)) {
    if (typeof value === 'number' || typeof value === 'boolean') out[key] = value;
    else if (typeof value === 'string') out[key] = value.slice(0, 80);
  }
  return out;
}
