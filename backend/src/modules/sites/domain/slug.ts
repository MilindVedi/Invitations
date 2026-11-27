import type { Occasion } from '@prisma/client';

/**
 * A site's slug is its subdomain — `<slug>.welcomeme.com` — so it follows DNS
 * label rules, tightened:
 *
 * - 3 to 40 characters of `a-z`, `0-9` and `-`
 * - starts and ends with a letter or digit
 * - no `--` anywhere (also rules out the `xn--` punycode prefix, which would
 *   let a slug render as a lookalike of another in some browsers)
 */
export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/**
 * Subdomains WelcomeMe needs for itself, now or later, and names that would
 * let a customer site pass as part of the platform. Compared exactly.
 */
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'about', 'account', 'accounts', 'admin', 'administrator', 'api', 'app', 'apps', 'assets',
  'auth', 'billing', 'blog', 'cdn', 'checkout', 'contact', 'dashboard', 'demo', 'dev', 'docs',
  'edit', 'editor', 'email', 'faq', 'files', 'ftp', 'help', 'home', 'img', 'images', 'info',
  'internal', 'invite', 'invites', 'legal', 'login', 'logout', 'mail', 'marketplace', 'media',
  'my', 'new', 'news', 'ns1', 'ns2', 'official', 'pay', 'payment', 'payments', 'preview',
  'pricing', 'privacy', 'register', 'root', 'secure', 'security', 'settings', 'shop', 'signin',
  'signup', 'smtp', 'staging', 'static', 'status', 'store', 'support', 'team', 'templates',
  'terms', 'test', 'upload', 'uploads', 'user', 'users', 'webmail', 'welcome', 'welcomeme',
  'www', 'www1', 'www2',
]);

export type SlugProblem = 'too-short' | 'too-long' | 'invalid-characters' | 'reserved';

/** Null when valid; otherwise why not. Expects an already-normalised slug. */
export function slugProblem(slug: string): SlugProblem | null {
  if (slug.length < SLUG_MIN_LENGTH) return 'too-short';
  if (slug.length > SLUG_MAX_LENGTH) return 'too-long';
  if (!SLUG_PATTERN.test(slug) || slug.includes('--')) return 'invalid-characters';
  if (RESERVED_SLUGS.has(slug)) return 'reserved';
  return null;
}

export const SLUG_PROBLEM_MESSAGES: Record<SlugProblem, string> = {
  'too-short': `Use at least ${SLUG_MIN_LENGTH} characters.`,
  'too-long': `Use at most ${SLUG_MAX_LENGTH} characters.`,
  'invalid-characters':
    'Use lowercase letters, numbers and single hyphens, starting and ending with a letter or number.',
  reserved: 'That address is reserved. Please choose another.',
};

/**
 * What a person typed, turned into slug form: lower-cased, accents stripped,
 * spaces and punctuation to single hyphens. "Milind & Priya's Engagement" →
 * "milind-priya-s-engagement". The result still has to pass `slugProblem`.
 */
export function normalizeSlug(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/g, '');
}

const OCCASION_WORD: Record<Occasion, string> = {
  ENGAGEMENT: 'engagement',
  WEDDING: 'wedding',
  BIRTHDAY: 'birthday',
  ANNIVERSARY: 'anniversary',
  BABY_SHOWER: 'babyshower',
  HOUSEWARMING: 'housewarming',
  OTHER: 'invite',
};

/** A first suggestion from a name and occasion: "Milind" + ENGAGEMENT → "milind-engagement". */
export function suggestSlug(name: string, occasion: Occasion): string {
  const word = OCCASION_WORD[occasion];
  const base = normalizeSlug(name).slice(0, SLUG_MAX_LENGTH - word.length - 1).replace(/-+$/g, '');
  const candidate = base ? `${base}-${word}` : word;
  return slugProblem(candidate) ? `${word}-${Date.now().toString(36)}` : candidate;
}
