/**
 * Removes what must never be stored in a log from free text this app did not
 * write itself: an error message from a library, a stack trace, a URL.
 *
 * This is a copy of backend/src/shared/logging/redact.ts, kept identical on
 * purpose (the browser sends reports through it before they leave, the server
 * runs them again on arrival). Patterns, not a parser: when in doubt, cut.
 * No lookbehind, so it parses on every browser.
 */
const RULES: ReadonlyArray<readonly [RegExp, string]> = [
  // Control characters (newline and tab are kept for stack traces).
  [/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, ""],
  // A URL's query string and fragment — where reset codes, OAuth codes and
  // signed-download signatures live — for absolute URLs, then site paths.
  [/(\b[a-z][a-z0-9+.-]*:\/\/[^\s?#"'`()<>]+)[?#][^\s"'`()<>:]*/gi, "$1"],
  [/(^|[\s("'`])(\/[^\s?#"'`()<>]*)[?#][^\s"'`()<>:]*/g, "$1$2"],
  // JSON Web Tokens (the access token is one).
  [/\beyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]*/g, "[jwt]"],
  // Authorization header values.
  [/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, "$1 [redacted]"],
  // key=value / "key": "value" where the key names a secret.
  [
    /([\w-]*(?:password|passwd|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|session[_-]?id|signature|credential)s?)(["']?\s*[:=]\s*["']?)[^\s"'&,;)}\]]+/gi,
    "$1$2[redacted]",
  ],
  [/\b(otp|code|pass|pin|auth|authorization|cookie|sig)(["']?\s*[:=]\s*["']?)[^\s"'&,;)}\]]+/gi, "$1$2[redacted]"],
  [/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[email]"],
  // Card-like digit runs, then Indian mobile numbers.
  [/(^|[^\d:])(?:\d[ -]?){12,18}\d(?![\d:])/g, "$1[number]"],
  [/(^|[^\d:+])(?:\+?91[ -]?)?[6-9]\d{4}[ -]?\d{5}(?![\d:])/g, "$1[phone]"],
  // Long hex strings: API keys, hashes of secrets.
  [/\b[a-f0-9]{32,}\b/gi, "[hex]"],
];

/** Cut to `max` characters first, so a huge string chosen by someone else cannot make the patterns slow. */
export function redactSecrets(text: string, max = 4000): string {
  let out = text.slice(0, max * 2);
  for (const [pattern, replacement] of RULES) out = out.replace(pattern, replacement);
  return out.slice(0, max);
}
