import type { Logger } from '@nestjs/common';
import { redactSecrets } from './redact';
import { errorSummary } from './safe-fields';

export type ActivityLevel = 'log' | 'warn' | 'error';

/**
 * One line per thing a person (or the payment provider) did — "registered for
 * a session", "payment settled", "webhook failed" — in a shape that can be
 * searched later rather than read.
 *
 * Every line carries `activity: <event name>` plus the identifiers needed to
 * follow one buyer or one order end to end (userId, orderNumber,
 * providerOrderId…). With LOG_FORMAT=json these land in Cloud Logging as
 * `jsonPayload.activity`, `jsonPayload.orderNumber`, etc., so
 * `jsonPayload.orderNumber="WM-000123"` returns the whole story of one
 * purchase.
 *
 * What never goes in: passwords, tokens, OTP codes, signatures, card or UPI
 * details, full payloads. Identifiers and outcomes only.
 */
export function activity(
  logger: Logger,
  event: string,
  fields: Record<string, unknown> = {},
  level: ActivityLevel = 'log',
  /** An already-redacted stack trace; makes an error-level line an Error Reporting event. */
  stack?: string,
): void {
  const entry: Record<string, unknown> = { activity: event };
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    // BigInt has no JSON form; money is minor units and fits a string exactly.
    entry[key] = typeof value === 'bigint' ? value.toString() : value;
  }
  if (stack) logger[level](entry, stack);
  else logger[level](entry);
}

/**
 * A failure worth an alert: the same line shape as `activity()` at error level,
 * plus the cause — its message (secrets and addresses redacted, one line) as
 * `error`, and its stack passed on so the structured logger turns the line into
 * a Cloud Error Reporting event. Never pass a request or response body in
 * `fields`; the cause is cleaned here, nothing else is.
 */
export function activityError(
  logger: Logger,
  event: string,
  cause: unknown,
  fields: Record<string, unknown> = {},
): void {
  const entry: Record<string, unknown> = { activity: event };
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    entry[key] = typeof value === 'bigint' ? value.toString() : value;
  }
  entry.error = errorSummary(cause, redactSecrets);
  const stack = cause instanceof Error && cause.stack ? redactSecrets(cause.stack) : undefined;
  if (stack) logger.error(entry, stack);
  else logger.error(entry);
}
