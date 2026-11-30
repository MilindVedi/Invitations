import { describe, expect, it } from 'vitest';
import { lockedViewsEmail } from './site-templates';

const base = { ownerName: 'Milind', siteTitle: 'Milind & Shreya', price: '₹199', activateUrl: 'https://welcomeme.in/dashboard/sites/x', everyHours: 4 };

describe('lockedViewsEmail', () => {
  it('first email: the count so far, no "since our last email"', () => {
    const mail = lockedViewsEmail({ ...base, attempts: 3, total: 3, firstEmail: true });
    expect(mail.subject).toBe('3 guests tried to open your invitation');
    expect(mail.text).toContain('3 guests tried to open "Milind & Shreya".');
    expect(mail.text).not.toContain('since our last email');
  });

  it('one visitor reads as "Someone"', () => {
    expect(lockedViewsEmail({ ...base, attempts: 1, total: 1, firstEmail: true }).subject).toBe('Someone tried to open your invitation');
  });

  it('later digests lead with the running total', () => {
    const mail = lockedViewsEmail({ ...base, attempts: 4, total: 11, firstEmail: false });
    expect(mail.subject).toBe('11 guests have tried to open your invitation');
    expect(mail.text).toContain('4 guests tried to open "Milind & Shreya" since our last email, 11 guests in all since it was locked.');
    expect(mail.text).toContain('at most once every 4 hours');
  });

  it('escapes the title in HTML', () => {
    const mail = lockedViewsEmail({ ...base, siteTitle: '<b>x</b>', attempts: 2, total: 2, firstEmail: true });
    expect(mail.html).not.toContain('<b>x</b>');
  });
});
