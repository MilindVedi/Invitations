/**
 * Whether a published site's guests can see it.
 *
 *   ACTIVE  — the one-time activation was paid. Visible for good.
 *   TRIAL   — inside the free window after first publish (TRIAL_DURATION_MINUTES).
 *   LOCKED  — the window has passed without payment. Guests see "this
 *             invitation is waiting to be activated by its host", and the visit
 *             is counted towards the owner's "someone tried to view" email.
 *
 * Derived from timestamps on every read rather than stored, so a site locks at
 * exactly the right moment with no job having to flip it.
 */
export type AccessState = 'ACTIVE' | 'TRIAL' | 'LOCKED';

export interface AccessFacts {
  activatedAt: Date | null;
  trialEndsAt: Date | null;
}

export function accessStateOf(site: AccessFacts, now: Date = new Date()): AccessState {
  if (site.activatedAt) return 'ACTIVE';
  if (site.trialEndsAt && now.getTime() < site.trialEndsAt.getTime()) return 'TRIAL';
  return 'LOCKED';
}

/** Whether guests may see the invitation's content (and RSVP). */
export function isViewable(state: AccessState): boolean {
  return state !== 'LOCKED';
}

/**
 * The trial end to set on a publish. Set once — at the first publish of an
 * unpaid site — and never moved, so unpublishing and republishing cannot be
 * used to restart the free window.
 */
export function trialEndOnPublish(
  site: AccessFacts,
  trialMinutes: number,
  now: Date = new Date(),
): Date | null {
  if (site.trialEndsAt) return site.trialEndsAt;
  if (site.activatedAt) return null;
  return new Date(now.getTime() + trialMinutes * 60_000);
}
