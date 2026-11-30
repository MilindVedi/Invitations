import { describe, expect, it } from 'vitest';
import { bucketFor, bucketLabels, fillSeries, istDay, parseRange, rangeStart } from './range';

// 30 Nov 2026, 10:00 in India.
const now = new Date('2026-11-30T04:30:00Z');

describe('analytics ranges', () => {
  it('defaults unknown ranges to 30 days', () => {
    expect(parseRange(undefined)).toBe('30d');
    expect(parseRange('forever')).toBe('30d');
    expect(parseRange('7d')).toBe('7d');
  });

  it('uses India calendar days', () => {
    // 20:00 UTC on the 29th is already 01:30 on the 30th in India.
    expect(istDay(new Date('2026-11-29T20:00:00Z'))).toBe('2026-11-30');
  });

  it('"7 days" is today and the six days before, from Indian midnight', () => {
    const start = rangeStart('7d', now, null);
    expect(start.toISOString()).toBe('2026-11-23T18:30:00.000Z');
    expect(bucketLabels(start, now, 'day')).toEqual([
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
    ]);
  });

  it('"all" starts at the first activity and switches to months past ~3 months', () => {
    const start = rangeStart('all', now, new Date('2026-06-15T12:00:00Z'));
    expect(bucketFor(start, now)).toBe('month');
    expect(bucketLabels(start, now, 'month')).toEqual(['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11']);
    expect(bucketFor(rangeStart('30d', now, null), now)).toBe('day');
  });

  it('fills missing buckets with zero', () => {
    expect(fillSeries(['a', 'b', 'c'], new Map([['b', 4]]))).toEqual([0, 4, 0]);
  });
});
