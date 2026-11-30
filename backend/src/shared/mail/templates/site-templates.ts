import { escapeHtml, renderEmail, type EmailContent } from './layout';

export function formatRupees(amountMinor: bigint, currency: string): string {
  const major = Number(amountMinor) / 100;
  return currency === 'INR'
    ? `₹${major.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
    : `${major.toFixed(2)} ${currency}`;
}

/**
 * The locked-views digest. `attempts` is since the previous email, `total`
 * since the invitation locked; the total is the number that tells the owner
 * how many guests are missing out, so later emails lead with it.
 */
export function lockedViewsEmail(input: {
  ownerName: string;
  siteTitle: string;
  attempts: number;
  total: number;
  /** The first of these emails for this invitation. */
  firstEmail: boolean;
  /** The gap between these emails (LOCKED_VIEW_NOTIFY_COOLDOWN_HOURS), told to the owner. */
  everyHours: number;
  price: string;
  activateUrl: string;
}): EmailContent {
  const guests = (n: number) => (n === 1 ? '1 guest' : `${n} guests`);
  const who = (n: number) => (n === 1 ? 'Someone' : guests(n));
  const total = Math.max(input.total, input.attempts);
  const since = input.firstEmail ? '' : ' since our last email';
  const cadence = `We send these as a summary, at most once every ${input.everyHours === 1 ? 'hour' : `${input.everyHours} hours`}.`;
  const subject =
    total > input.attempts && !input.firstEmail
      ? `${guests(total)} have tried to open your invitation`
      : `${who(input.attempts)} tried to open your invitation`;
  const count = (title: string) =>
    total > input.attempts
      ? `${guests(input.attempts)} tried to open ${title}${since}, ${guests(total)} in all since it was locked.`
      : `${who(input.attempts)} tried to open ${title}${since}.`;
  return renderEmail({
    subject,
    paragraphsHtml: [
      `Hi ${escapeHtml(input.ownerName)},`,
      `${count(`<strong>${escapeHtml(input.siteTitle)}</strong>`)} Your invitation isn't activated yet, so they saw a "waiting to be activated" message instead.`,
      `Activate it once for ${escapeHtml(input.price)} and every guest can see it, for good. No subscription.`,
      cadence,
    ],
    button: { label: 'Activate my invitation', url: input.activateUrl },
    text:
      `Hi ${input.ownerName},\n\n${count(`"${input.siteTitle}"`)} Your invitation isn't activated yet.\n\n` +
      `Activate it once for ${input.price} and every guest can see it, for good:\n${input.activateUrl}\n\n` +
      cadence,
  });
}

export function trialEndedEmail(input: {
  ownerName: string;
  siteTitle: string;
  price: string;
  activateUrl: string;
}): EmailContent {
  return renderEmail({
    subject: 'Your free preview has ended',
    paragraphsHtml: [
      `Hi ${escapeHtml(input.ownerName)},`,
      `The free preview of <strong>${escapeHtml(input.siteTitle)}</strong> has ended. Guests opening the link now see that the invitation is waiting to be activated.`,
      `Activate it once for ${escapeHtml(input.price)} — it stays live for good, with no recurring charges.`,
    ],
    button: { label: 'Activate my invitation', url: input.activateUrl },
    text:
      `Hi ${input.ownerName},\n\nThe free preview of "${input.siteTitle}" has ended. ` +
      `Activate it once for ${input.price}:\n${input.activateUrl}`,
  });
}

export function activationReceiptEmail(input: {
  ownerName: string;
  siteTitle: string;
  orderNumber: string;
  amount: string;
  publicUrl: string;
}): EmailContent {
  return renderEmail({
    subject: `Your invitation is live — receipt ${input.orderNumber}`,
    paragraphsHtml: [
      `Hi ${escapeHtml(input.ownerName)},`,
      `Thank you! <strong>${escapeHtml(input.siteTitle)}</strong> is now activated. Every guest with the link can see it.`,
      `Order ${escapeHtml(input.orderNumber)} · ${escapeHtml(input.amount)} · one-time payment`,
    ],
    button: { label: 'Open my invitation', url: input.publicUrl },
    text:
      `Hi ${input.ownerName},\n\nThank you! "${input.siteTitle}" is now activated.\n` +
      `Order ${input.orderNumber} · ${input.amount} · one-time payment\n\n${input.publicUrl}`,
  });
}

/** Sent once, when refunds on an order add up to the whole amount. */
export function refundEmail(input: {
  ownerName: string;
  siteTitle: string | null;
  orderNumber: string;
  amount: string;
  /** False when another payment still keeps the site active (it was paid for twice). */
  activationRemoved: boolean;
  dashboardUrl: string;
}): EmailContent {
  const what = input.siteTitle ? ` for “${input.siteTitle}”` : '';
  const removed = 'The invitation is no longer activated, so guests opening the link see that it is waiting to be activated.';
  return renderEmail({
    subject: `Refund for order ${input.orderNumber}`,
    paragraphsHtml: [
      `Hi ${escapeHtml(input.ownerName)},`,
      `We've refunded ${escapeHtml(input.amount)} for order ${escapeHtml(input.orderNumber)}${escapeHtml(what)}. ` +
        'It usually reaches your account within 5–7 working days.',
      ...(input.activationRemoved ? [removed] : []),
    ],
    button: { label: 'Open my invitations', url: input.dashboardUrl },
    text:
      `Hi ${input.ownerName},\n\nWe've refunded ${input.amount} for order ${input.orderNumber}${what}. ` +
      `It usually reaches your account within 5–7 working days.\n` +
      (input.activationRemoved ? `\n${removed}\n` : '') +
      `\n${input.dashboardUrl}`,
  });
}
