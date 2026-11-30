import { redactSecrets } from './redact';

/** What a browser may tell us about an error it hit. Everything is untrusted text. */
export interface ClientErrorInput {
  message: string;
  stack?: string;
  /** The page the error happened on. Any query string or fragment is dropped here. */
  path?: string;
  /** The build that served the page, so an issue can be tied to a deploy. */
  release?: string;
  /** Next.js's server-side error digest, when the error came from a server render. */
  digest?: string;
}

export interface ClientErrorRecord {
  message: string;
  stack?: string;
  path?: string;
  release?: string;
  digest?: string;
}

const MAX_MESSAGE = 300;
const MAX_STACK = 3000;
const MAX_PATH = 200;

/**
 * Cleans a browser's error report before it is logged. Never trust the page:
 * a modified client can send anything, and an honest one can have a reset code
 * in its URL or an email address in an exception message. So text goes through
 * `redactSecrets`, the path loses its query string and fragment, and every
 * field is cut to a fixed length.
 *
 * No user input values are logged on purpose: a form field's value could end up
 * in an exception message, and the redaction patterns are a net, not a
 * guarantee, which is why the length caps are short.
 */
export function sanitiseClientError(input: ClientErrorInput): ClientErrorRecord {
  const clean = (value: string | undefined, max: number): string | undefined => {
    if (!value) return undefined;
    // Cut before redacting too: the patterns are not free on a 50 KB string an
    // attacker chose, and the report endpoint is anonymous.
    const text = redactSecrets(value.slice(0, max * 2)).slice(0, max).trim();
    return text || undefined;
  };

  const path = input.path?.split(/[?#]/)[0];

  return {
    message: clean(input.message, MAX_MESSAGE) ?? 'Unknown error',
    stack: clean(input.stack, MAX_STACK),
    path: clean(path, MAX_PATH),
    release: input.release?.replace(/[^\w.@:+-]/g, '').slice(0, 60) || undefined,
    digest: input.digest?.replace(/[^\w-]/g, '').slice(0, 40) || undefined,
  };
}
