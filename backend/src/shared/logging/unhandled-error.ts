import { redactSecrets } from './redact';

/**
 * What is safe to write down about an error nobody planned for. The message and
 * stack are run through `redactSecrets` because they are produced by libraries
 * that quote their input: Prisma includes the failing query's arguments (an
 * email, a hash), a JSON parser quotes the bad text, a provider client echoes
 * the request. Frames survive, values do not.
 */
export interface UnhandledErrorInfo {
  readonly name: string;
  readonly message: string;
  readonly stack?: string;
  /** Prisma's `P2002`-style code or a Node `ECONNRESET`-style code, when the error has one. */
  readonly code?: string;
}

const MAX_MESSAGE = 500;

export function describeUnhandledError(error: unknown): UnhandledErrorInfo {
  if (error instanceof Error) {
    const code = (error as { code?: unknown }).code;
    return {
      name: error.name,
      // Prisma messages are multi-line and start with the invocation; keep the
      // tail, which names the problem, and drop the quoted arguments.
      message: oneLine(redactSecrets(error.message)).slice(-MAX_MESSAGE),
      stack: error.stack ? redactSecrets(error.stack) : undefined,
      code: typeof code === 'string' || typeof code === 'number' ? String(code).slice(0, 40) : undefined,
    };
  }
  return { name: 'NonError', message: oneLine(redactSecrets(safeString(error))).slice(0, MAX_MESSAGE) };
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function safeString(value: unknown): string {
  try {
    return typeof value === 'string' ? value : (JSON.stringify(value) ?? String(value));
  } catch {
    return String(value);
  }
}
