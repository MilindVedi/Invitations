import { describe, expect, it } from 'vitest';
import { describeUnhandledError } from './unhandled-error';

describe('describeUnhandledError', () => {
  it('redacts addresses and secrets from message and stack', () => {
    const error = new Error('Invalid invocation: where: { email: "someone@example.com" } token=abcdef123456');
    const info = describeUnhandledError(error);
    expect(info.message).not.toContain('someone@example.com');
    expect(info.message).not.toContain('abcdef123456');
    expect(info.stack).not.toContain('someone@example.com');
    expect(info.name).toBe('Error');
  });

  it('keeps an error code', () => {
    const error = Object.assign(new Error('boom'), { code: 'P2002' });
    expect(describeUnhandledError(error).code).toBe('P2002');
  });

  it('handles things that are not errors', () => {
    expect(describeUnhandledError('plain text').message).toBe('plain text');
    expect(describeUnhandledError({ a: 1 }).message).toBe('{"a":1}');
    expect(describeUnhandledError(undefined).message).toBeTruthy();
  });
});
