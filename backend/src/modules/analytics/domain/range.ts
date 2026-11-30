/**
 * The periods the admin dashboard offers, and how its chart is bucketed.
 * Everything is in India time: a "day" is an Indian calendar day, as the
 * owners and guests live it (site_daily_visits uses the same day).
 */
export const RANGE_KEYS = ['7d', '30d', '90d', '365d', 'all'] as const;
export type RangeKey = (typeof RANGE_KEYS)[number];
export type Bucket = 'day' | 'month';

const DAYS: Record<Exclude<RangeKey, 'all'>, number> = { '7d': 7, '30d': 30, '90d': 90, '365d': 365 };
const TZ = 'Asia/Kolkata';

export function parseRange(raw: string | undefined): RangeKey {
  return (RANGE_KEYS as readonly string[]).includes(raw ?? '') ? (raw as RangeKey) : '30d';
}

/** "2026-11-30" — the Indian calendar day of an instant. */
export function istDay(at: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(at);
}

/** Midnight in India, as an instant, of the day `at` falls on. */
export function istMidnight(at: Date): Date {
  return new Date(`${istDay(at)}T00:00:00+05:30`);
}

/**
 * Where the period starts: midnight (India) of the first day, so "7 days" is
 * today plus the six before it. `all` starts at `firstActivity` (the first
 * sign-up), or now when there is nothing yet.
 */
export function rangeStart(key: RangeKey, now: Date, firstActivity: Date | null): Date {
  if (key === 'all') return istMidnight(firstActivity ?? now);
  const today = istMidnight(now);
  return new Date(today.getTime() - (DAYS[key] - 1) * 86_400_000);
}

/** Days up to about three months, months beyond — a readable number of bars either way. */
export function bucketFor(start: Date, now: Date): Bucket {
  return now.getTime() - start.getTime() > 92 * 86_400_000 ? 'month' : 'day';
}

/** Every bucket label from start to now inclusive ("2026-11-30" or "2026-11"), so empty days show as zero. */
export function bucketLabels(start: Date, now: Date, bucket: Bucket): string[] {
  const labels: string[] = [];
  const last = istDay(now);
  if (bucket === 'day') {
    for (let t = istMidnight(start).getTime(); ; t += 86_400_000) {
      const day = istDay(new Date(t));
      labels.push(day);
      if (day >= last || labels.length > 400) break;
    }
    return labels;
  }
  let [year, month] = istDay(start).split('-').map(Number);
  const [lastYear, lastMonth] = last.split('-').map(Number);
  while (year < lastYear || (year === lastYear && month <= lastMonth)) {
    labels.push(`${year}-${String(month).padStart(2, '0')}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
    if (labels.length > 400) break;
  }
  return labels;
}

/** Lines a sparse `{label → value}` map up against the full label list, filling gaps with zero. */
export function fillSeries(labels: string[], values: Map<string, number>): number[] {
  return labels.map((label) => values.get(label) ?? 0);
}
