import { describe, expect, it } from 'vitest';
import { sanitiseClientError } from './client-error';

describe('sanitiseClientError', () => {
  it('drops the query string and fragment from the path', () => {
    expect(sanitiseClientError({ message: 'x', path: '/reset?code=123456&email=a@b.com#frag' }).path).toBe('/reset');
  });

  it('redacts secrets and addresses from message and stack', () => {
    const out = sanitiseClientError({
      message: 'Failed for someone@example.com with token=abcdef123456',
      stack: 'Error: boom\n    at f (https://x.test/a.js:1:2?token=zzzzzzzz)',
    });
    expect(out.message).not.toContain('someone@example.com');
    expect(out.message).not.toContain('abcdef123456');
    expect(out.stack).not.toContain('zzzzzzzz');
    expect(out.stack).toContain('a.js:1:2');
  });

  it('truncates long fields and tolerates missing ones', () => {
    const out = sanitiseClientError({ message: 'a'.repeat(5000), stack: 'b'.repeat(50000) });
    expect(out.message.length).toBeLessThanOrEqual(300);
    expect(out.stack!.length).toBeLessThanOrEqual(3000);
    expect(sanitiseClientError({ message: '' }).message).toBe('Unknown error');
  });

  it('keeps release and digest to safe characters', () => {
    const out = sanitiseClientError({ message: 'x', release: 'v1.2.3 <script>', digest: '123 456\n' });
    expect(out.release).toBe('v1.2.3script');
    expect(out.digest).toBe('123456');
  });
});
