import { describe, expect, it } from 'vitest';
import { templateCatalogue } from '../../templates/domain/catalogue';
import { accessStateOf, trialEndOnPublish } from './access';
import { parseContent, primaryEventDate, publishProblems, referencedMediaIds, rsvpOpen } from './content';
import { normalizeSlug, slugProblem, suggestSlug } from './slug';

const HOUR = 3_600_000;
const now = new Date('2026-12-01T10:00:00Z');

describe('accessStateOf', () => {
  it('is ACTIVE once paid, whatever the trial says', () => {
    expect(accessStateOf({ activatedAt: now, trialEndsAt: new Date(now.getTime() - HOUR) }, now)).toBe('ACTIVE');
  });

  it('is TRIAL inside the free window and LOCKED from its last instant on', () => {
    const trialEndsAt = new Date(now.getTime() + 1);
    expect(accessStateOf({ activatedAt: null, trialEndsAt }, now)).toBe('TRIAL');
    expect(accessStateOf({ activatedAt: null, trialEndsAt }, new Date(now.getTime() + 1))).toBe('LOCKED');
  });

  it('is LOCKED for a site never published (no trial yet)', () => {
    expect(accessStateOf({ activatedAt: null, trialEndsAt: null }, now)).toBe('LOCKED');
  });
});

describe('trialEndOnPublish', () => {
  it('starts the window at the first publish', () => {
    expect(trialEndOnPublish({ activatedAt: null, trialEndsAt: null }, 120, now)).toEqual(
      new Date(now.getTime() + 2 * HOUR),
    );
  });

  it('never moves an existing window — republishing does not restart the trial', () => {
    const original = new Date(now.getTime() - 5 * HOUR);
    expect(trialEndOnPublish({ activatedAt: null, trialEndsAt: original }, 120, now)).toBe(original);
  });

  it('gives an already-paid site no trial at all', () => {
    expect(trialEndOnPublish({ activatedAt: now, trialEndsAt: null }, 120, now)).toBeNull();
  });
});

describe('slugs', () => {
  it('normalises what people type', () => {
    expect(normalizeSlug("  Milind & Priya's Engagement!! ")).toBe('milind-priya-s-engagement');
    expect(normalizeSlug('Ánanyá_Birthday')).toBe('ananya-birthday');
    expect(normalizeSlug('---a--b---')).toBe('a-b');
  });

  it('accepts DNS-safe slugs and explains the rest', () => {
    expect(slugProblem('milind-engagement')).toBeNull();
    expect(slugProblem('ab')).toBe('too-short');
    expect(slugProblem('a'.repeat(41))).toBe('too-long');
    expect(slugProblem('-milind')).toBe('invalid-characters');
    expect(slugProblem('milind-')).toBe('invalid-characters');
    expect(slugProblem('xn--milind')).toBe('invalid-characters');
    expect(slugProblem('Milind')).toBe('invalid-characters');
    expect(slugProblem('www')).toBe('reserved');
    expect(slugProblem('api')).toBe('reserved');
  });

  it('suggests name + occasion, within the length limit', () => {
    expect(suggestSlug('Rahul', 'BIRTHDAY')).toBe('rahul-birthday');
    const long = suggestSlug('a very long name that keeps going and going', 'HOUSEWARMING');
    expect(long.length).toBeLessThanOrEqual(40);
    expect(slugProblem(long)).toBeNull();
    expect(slugProblem(suggestSlug('', 'OTHER'))).toBeNull();
  });
});

describe('content', () => {
  it('every catalogue template ships valid default content', () => {
    for (const template of templateCatalogue()) {
      const parsed = parseContent(template.defaultContent);
      expect(parsed, template.key).toMatchObject({ ok: true });
    }
  });

  it('refuses script links — a javascript: URL on a public page would be stored XSS', () => {
    const base = templateCatalogue()[0].defaultContent;
    const evil = {
      ...base,
      events: [{ ...base.events[0], mapUrl: 'javascript:alert(document.cookie)' }],
    };
    expect(parseContent(evil).ok).toBe(false);
  });

  it('refuses unknown keys rather than storing them', () => {
    const base = templateCatalogue()[0].defaultContent;
    expect(parseContent({ ...base, surprise: true }).ok).toBe(false);
  });

  it('collects media references and the earliest event', () => {
    const id1 = '0190f0f0-0000-7000-8000-000000000001';
    const id2 = '0190f0f0-0000-7000-8000-000000000002';
    const parsed = parseContent({
      ...templateCatalogue()[1].defaultContent,
      hero: { title: 'A & B', coverMediaId: id1 },
      gallery: [id1, id2],
    });
    if (!parsed.ok) throw new Error(parsed.issues.join('\n'));

    expect(referencedMediaIds(parsed.content).sort()).toEqual([id1, id2]);
    expect(primaryEventDate(parsed.content)?.toISOString()).toBe(
      new Date(parsed.content.events[0].startsAt).toISOString(),
    );
  });

  it('accepts an optional pattern photo and counts it as a media reference', () => {
    const id1 = '0190f0f0-0000-7000-8000-000000000001';
    const id3 = '0190f0f0-0000-7000-8000-000000000003';
    const base = templateCatalogue()[1].defaultContent;
    const withPattern = parseContent({ ...base, hero: { title: 'A & B', coverMediaId: id1, patternMediaId: id3 } });
    if (!withPattern.ok) throw new Error(withPattern.issues.join('\n'));
    expect(withPattern.content.hero.patternMediaId).toBe(id3);
    expect(referencedMediaIds(withPattern.content).sort()).toEqual([id1, id3]);

    // The same photo as cover and pattern is one reference.
    const same = parseContent({ ...base, hero: { title: 'A & B', coverMediaId: id1, patternMediaId: id1 } });
    if (!same.ok) throw new Error(same.issues.join('\n'));
    expect(referencedMediaIds(same.content)).toEqual([id1]);

    const cleared = parseContent({ ...base, hero: { title: 'A & B', patternMediaId: null } });
    if (!cleared.ok) throw new Error(cleared.issues.join('\n'));
    expect(cleared.content.hero.patternMediaId).toBeNull();
    expect(referencedMediaIds({ ...cleared.content, gallery: [], story: [], hosts: [] })).toEqual([]);
    expect(parseContent({ ...base, hero: { title: 'A & B', patternMediaId: 'not-a-media-id' } }).ok).toBe(false);
  });

  it('demands a headline and an event before publishing', () => {
    const parsed = parseContent({ ...templateCatalogue()[2].defaultContent, hero: { title: '' }, events: [] });
    if (!parsed.ok) throw new Error(parsed.issues.join('\n'));
    expect(publishProblems(parsed.content)).toHaveLength(2);
  });

  it('keeps replies off and "with best compliments from" empty unless the owner adds them', () => {
    const { compliments: _c, rsvp: _r, ...older } = templateCatalogue()[0].defaultContent;
    const parsed = parseContent(older);
    if (!parsed.ok) throw new Error(parsed.issues.join('\n'));
    expect(parsed.content.compliments).toEqual({ names: [] });
    expect(parsed.content.rsvp.enabled).toBe(false);

    const withNames = parseContent({ ...older, compliments: { title: 'Swagatotsuk', names: ['Sharma family', 'Gupta family'] } });
    expect(withNames.ok && withNames.content.compliments.names).toEqual(['Sharma family', 'Gupta family']);
    expect(parseContent({ ...older, compliments: { names: [''] } }).ok).toBe(false);
    expect(parseContent({ ...older, compliments: { names: Array(41).fill('A family') } }).ok).toBe(false);
  });

  it('closes RSVPs after the end of the deadline day in India', () => {
    const parsed = parseContent({ ...templateCatalogue()[0].defaultContent, rsvp: { enabled: true, deadline: '2026-12-01' } });
    if (!parsed.ok) throw new Error(parsed.issues.join('\n'));
    expect(rsvpOpen(parsed.content, new Date('2026-12-01T18:29:00Z'))).toBe(true); // 23:59 IST
    expect(rsvpOpen(parsed.content, new Date('2026-12-01T18:31:00Z'))).toBe(false);
  });
});
