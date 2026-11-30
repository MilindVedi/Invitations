import { describe, expect, it } from 'vitest';
import { changedKeys, errorSummary, issuePaths, stableStringify } from './safe-fields';
import { redactSecrets } from './redact';

describe('safe-fields', () => {
  it('compares objects regardless of key order', () => {
    expect(stableStringify({ b: 1, a: { d: 1, c: 2 } })).toBe(stableStringify({ a: { c: 2, d: 1 }, b: 1 }));
  });

  it('lists only the keys that changed, never values', () => {
    const before = { hero: { title: 'A' }, events: [], rsvp: { enabled: true } };
    const after = { rsvp: { enabled: true }, hero: { title: 'B' }, events: [], story: [] };
    expect(changedKeys(before, after)).toEqual(['hero', 'story']);
    expect(changedKeys(before, before)).toEqual([]);
  });

  it('keeps only the path of a validation issue', () => {
    expect(issuePaths(["hero.mood: Invalid enum value. received 'my secret'", 'content: Required'])).toEqual([
      'hero.mood',
      'content',
    ]);
  });

  it('summarises an error on one redacted line', () => {
    const out = errorSummary(new Error('failed for a@b.com\nwith token=abc12345'), redactSecrets);
    expect(out).not.toContain('a@b.com');
    expect(out).not.toContain('abc12345');
    expect(out).not.toContain('\n');
  });
});

describe('summariseSweepResult', () => {
  it('keeps flat scalars and drops anything nested', async () => {
    const { summariseSweepResult } = await import('./safe-fields');
    expect(summariseSweepResult({ sent: 3, ok: true, note: 'x', rows: [{ email: 'a@b.com' }], deep: { a: 1 } })).toEqual({
      sent: 3,
      ok: true,
      note: 'x',
    });
    expect(summariseSweepResult(undefined)).toBeUndefined();
    expect(summariseSweepResult([1, 2])).toBeUndefined();
  });
});
