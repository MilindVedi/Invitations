// End-to-end smoke test of the whole customer journey against a RUNNING API.
//
//   API_LOG=api.log node scripts/e2e-smoke.mjs
//
// Needs: the API started with MAIL_DRIVER=log, PAYMENT_DRIVER=stub and
// ADMIN_EMAILS=smoke-admin@example.com, its
// output written to API_LOG (emailed codes are read from there), and the same
// DATABASE_URL in the environment (used once, to make the 2-hour trial "pass"
// without waiting). Creates its own throwaway account and deletes its site.
// Never point this at production.
import { readFileSync } from 'node:fs';
import { createHmac, randomBytes } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const API = (process.env.API_URL ?? 'http://localhost:4100/api').replace(/\/$/, '');
const LOG = process.env.API_LOG;
if (!LOG) throw new Error('Set API_LOG to the file the API writes its output to');

let passed = 0;
const failures = [];
function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${name}`);
  } else {
    failures.push(name);
    console.log(`  ✗ ${name} ${detail}`);
  }
}

async function call(method, path, { token, body, headers = {}, form } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: response.status, json };
}

/** The newest 6-digit code emailed to `email`, read from the API's log output. */
async function codeFor(email, after) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const log = readFileSync(LOG, 'utf8').replace(/\x1b\[[0-9;]*m/g, '');
    const blocks = log.split('EMAIL (not actually sent)').slice(1).filter((b) => b.includes(`To:      ${email}`));
    const matches = blocks.map((b) => b.match(/code (?:is|to [^.]*? is) (\d{6})/)?.[1]).filter(Boolean);
    const code = matches.at(-1);
    if (code && code !== after) return code;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No code found in ${LOG} for ${email}`);
}

function logContains(text) {
  return readFileSync(LOG, 'utf8').includes(text);
}

/** A Razorpay-shaped webhook delivery, signed the way the stub driver checks it. */
async function webhook(body, { signature } = {}) {
  const raw = JSON.stringify(body);
  const response = await fetch(`${API}/webhooks/razorpay`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-razorpay-signature': signature ?? createHmac('sha256', process.env.STUB_PAYMENT_SECRET).update(raw).digest('hex'),
    },
    body: raw,
  });
  return { status: response.status, json: await response.json().catch(() => null) };
}
const eventId = () => `evt_smoke_${randomBytes(6).toString('hex')}`;

// A real 1×1 PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

const prisma = new PrismaClient();
const email = `smoke-${randomBytes(4).toString('hex')}@example.com`;
const password = 'correct-horse-battery';

try {
  console.log('Health & catalogue');
  check('health ok', (await call('GET', '/health')).json?.status === 'ok');
  const occasions = await call('GET', '/occasions');
  check('occasions listed', occasions.json?.some?.((o) => o.key === 'ENGAGEMENT' && o.templateCount > 0));
  const plan = await call('GET', '/activation/plan');
  check('activation plan', plan.status === 200 && Number(plan.json.amountMinor) > 0, JSON.stringify(plan.json));
  const methods = await call('GET', '/auth/methods');
  check('auth methods: password signup on', methods.json?.passwordSignup === true);

  console.log('Email signup / login');
  check('signup start', (await call('POST', '/auth/signup/start', { body: { email, name: 'Smoke Test', password } })).status === 200);
  check('duplicate pending signup still fine', (await call('POST', '/auth/signup/start', { body: { email, password } })).status === 200);
  const signupCode = await codeFor(email);
  check('wrong code refused', (await call('POST', '/auth/signup/verify', { body: { email, code: signupCode === '000000' ? '111111' : '000000' } })).status === 400);
  const signedUp = await call('POST', '/auth/signup/verify', { body: { email, code: signupCode } });
  check('signup verify creates account', signedUp.status === 200 && signedUp.json?.user?.email === email, JSON.stringify(signedUp.json));
  check('signup again refused (409)', (await call('POST', '/auth/signup/start', { body: { email, password } })).status === 409);
  const login = await call('POST', '/auth/login', { body: { email, password } });
  check('password login', login.status === 200);
  check('wrong password refused', (await call('POST', '/auth/login', { body: { email, password: 'nope-nope-nope' } })).status === 401);
  let token = login.json.tokens.accessToken;
  const me = await call('GET', '/auth/me', { token });
  check('me', me.json?.email === email && me.json?.hasPassword === true);
  check('no token → 401', (await call('GET', '/sites')).status === 401);

  console.log('Legal acceptance at sign-up');
  const accepted = await call('POST', '/legal/accept', { token, body: { documents: ['TERMS', 'PRIVACY'], context: 'SIGNUP' } });
  check('terms + privacy accepted at sign-up', accepted.status === 201 && accepted.json?.recorded?.length === 2, JSON.stringify(accepted.json));
  const acceptAgain = await call('POST', '/legal/accept', { token, body: { documents: ['TERMS'], context: 'SIGNUP' } });
  check('accepting the same version twice adds nothing', acceptAgain.status === 201 && (await prisma.legalAcceptance.count({ where: { user: { email } } })) === 2);
  check('the contact page cannot be "accepted"', (await call('POST', '/legal/accept', { token, body: { documents: ['CONTACT'], context: 'SIGNUP' } })).status === 400);
  const legalMe = await call('GET', '/legal/me', { token });
  check('legal/me: up to date with terms', legalMe.json?.documents?.find((d) => d.type === 'TERMS')?.upToDate === true, JSON.stringify(legalMe.json));

  console.log('Refresh rotation & replay detection');
  const r1 = login.json.tokens.refreshToken;
  const rotated = await call('POST', '/auth/refresh', { body: { refreshToken: r1 } });
  check('refresh rotates', rotated.status === 200 && rotated.json.refreshToken !== r1);
  check('replayed refresh refused', (await call('POST', '/auth/refresh', { body: { refreshToken: r1 } })).status === 401);
  check('family revoked after replay', (await call('POST', '/auth/refresh', { body: { refreshToken: rotated.json.refreshToken } })).status === 401);

  console.log('Sites');
  const site = await call('POST', '/sites', { token, body: { templateKey: 'engagement-royal', title: 'Smoke & Test' } });
  check('create site', site.status === 201, JSON.stringify(site.json));
  const id = site.json.id;
  const slug = site.json.slug;
  check('slug suggested from title', /^smoke-test-engagement/.test(slug), slug);
  check('reserved slug refused', (await call('GET', '/sites/slug-check?slug=www', { token })).json?.available === false);
  check('draft not public', (await call('GET', `/public/sites/${slug}`)).status === 404);

  const other = await call('POST', '/sites', { token: (await call('POST', '/auth/login', { body: { email, password } })).json.tokens.accessToken, body: { templateKey: 'birthday-balloons' } });
  check('second site (other template)', other.status === 201);

  const form = new FormData();
  form.append('file', new Blob([PNG], { type: 'image/png' }), 'cover.png');
  const photo = await call('POST', `/sites/${id}/media`, { token, form });
  check('photo upload', photo.status === 201 && photo.json?.mimeType === 'image/png', JSON.stringify(photo.json));
  const fake = new FormData();
  fake.append('file', new Blob([Buffer.from('<script>alert(1)</script>')], { type: 'image/png' }), 'x.png');
  check('non-image refused (magic bytes)', (await call('POST', `/sites/${id}/media`, { token, form: fake })).status === 400);
  check('photo url serves', (await fetch(photo.json.url)).status === 200);

  const content = { ...site.json.content, hero: { ...site.json.content.hero, coverMediaId: photo.json.id }, gallery: [photo.json.id], rsvp: { enabled: true } };
  check('save draft with photo', (await call('PATCH', `/sites/${id}`, { token, body: { content } })).status === 200);
  const evil = { ...content, events: [{ ...content.events[0], mapUrl: 'javascript:alert(1)' }] };
  check('javascript: link refused', (await call('PATCH', `/sites/${id}`, { token, body: { content: evil } })).status === 400);
  const foreign = { ...content, gallery: ['0190f0f0-0000-7000-8000-000000000001'] };
  check('foreign media id refused', (await call('PATCH', `/sites/${id}`, { token, body: { content: foreign } })).status === 400);

  console.log('Publish → trial');
  const published = await call('POST', `/sites/${id}/publish`, { token });
  check('publish', published.status === 200 && published.json.access === 'TRIAL', JSON.stringify(published.json?.access));
  const trialEnds = published.json.trialEndsAt;
  const pub = await call('GET', `/public/sites/${slug}`);
  check('public: TRIAL with content', pub.json?.state === 'TRIAL' && pub.json.content.hero.title.length > 0);
  check('public: media resolved', pub.json?.media?.[photo.json.id]?.startsWith('http'));
  check('visit counted', (await call('POST', `/public/sites/${slug}/visits`)).json?.state === 'TRIAL');
  const republished = await call('POST', `/sites/${id}/publish`, { token });
  check('republish keeps trial end', republished.json.trialEndsAt === trialEnds);

  console.log('RSVP');
  const rsvp = await call('POST', `/public/sites/${slug}/rsvps`, { body: { name: 'Guest One', response: 'ATTENDING', guestCount: 3 } });
  check('guest RSVP', rsvp.status === 201 && rsvp.json?.editKey);
  check('RSVP edit with key', (await call('PUT', `/public/sites/${slug}/rsvps/${rsvp.json.id}`, { body: { name: 'Guest One', response: 'MAYBE', guestCount: 2, editKey: rsvp.json.editKey } })).status === 200);
  check('RSVP edit with wrong key refused', (await call('PUT', `/public/sites/${slug}/rsvps/${rsvp.json.id}`, { body: { name: 'X', response: 'ATTENDING', guestCount: 1, editKey: 'x'.repeat(32) } })).status === 404);
  await call('POST', `/public/sites/${slug}/rsvps`, { body: { name: 'Guest Two', response: 'ATTENDING', guestCount: 2 } });
  const rsvps = await call('GET', `/sites/${id}/rsvps`, { token });
  check('owner RSVP summary', rsvps.json?.summary?.attending === 1 && rsvps.json.summary.maybe === 1 && rsvps.json.summary.expectedGuests === 2, JSON.stringify(rsvps.json?.summary));
  check('edit key never returned to owner', !JSON.stringify(rsvps.json).includes('editKey'));

  console.log('Trial ends → locked');
  await prisma.site.update({ where: { id }, data: { trialEndsAt: new Date(Date.now() - 60_000) } });
  const locked = await call('GET', `/public/sites/${slug}`);
  check('public: LOCKED teaser only', locked.json?.state === 'LOCKED' && !('content' in locked.json), JSON.stringify(locked.json));
  for (let i = 0; i < 3; i += 1) await call('POST', `/public/sites/${slug}/visits`);
  const counted = await prisma.site.findUnique({ where: { id } });
  check('locked visits aggregated', counted.lockedViewsPending === 3 && counted.lockedViewsTotal === 3, `${counted.lockedViewsPending}/${counted.lockedViewsTotal}`);
  check('RSVP refused while locked', (await call('POST', `/public/sites/${slug}/rsvps`, { body: { name: 'Late', response: 'ATTENDING', guestCount: 1 } })).status === 403);

  console.log('Sweeps (scheduler) → owner emails');
  check('internal route refused via frontend header', (await call('POST', '/internal/sweeps', { headers: { 'x-welcomeme-via-frontend': '1' } })).status === 404);
  const sweep = await call('POST', '/internal/sweeps');
  check('sweep runs', sweep.json?.ran === true, JSON.stringify(sweep.json));
  check('trial-ended email sent', sweep.json?.results?.['owner-notifications']?.trialEndedEmails >= 1);
  check('locked-views email sent', sweep.json?.results?.['owner-notifications']?.lockedViewEmails >= 1);
  check('email says 3 guests', logContains('3 guests tried to open your invitation'));
  const second = await call('POST', '/internal/sweeps');
  check('no duplicate emails on next sweep', second.json?.results?.['owner-notifications']?.lockedViewEmails === 0 && second.json.results['owner-notifications'].trialEndedEmails === 0);

  console.log('Activation (stub Razorpay)');
  let checkout = await call('POST', `/sites/${id}/activation/checkout`, { token });
  const ack = await call('POST', '/legal/accept', { token, body: { documents: ['TERMS', 'REFUND'], context: 'CHECKOUT', orderId: checkout.json?.orderId } });
  check('terms + refund policy acknowledged for this order', ack.status === 201 && ack.json?.recorded?.length === 2, JSON.stringify(ack.json));
  check('checkout acknowledgement needs an order', (await call('POST', '/legal/accept', { token, body: { documents: ['REFUND'], context: 'CHECKOUT' } })).status === 400);
  check('checkout created', checkout.status === 201 && checkout.json?.driver === 'stub' && /^WM-\d{6}$/.test(checkout.json.orderNumber), JSON.stringify(checkout.json));
  check('a second click reuses the open order', (await call('POST', `/sites/${id}/activation/checkout`, { token })).json?.orderId === checkout.json.orderId);
  // As after switching Razorpay from test to live keys: the provider no longer knows the open order.
  await prisma.payment.updateMany({ where: { orderId: checkout.json.orderId }, data: { providerOrderId: `order_stale_${randomBytes(4).toString('hex')}` } });
  const fresh = await call('POST', `/sites/${id}/activation/checkout`, { token });
  check('an order the provider no longer knows is not reused', fresh.status === 201 && fresh.json?.orderId !== checkout.json.orderId, JSON.stringify(fresh.json));
  checkout = fresh;
  const paid = await call('POST', `/dev/orders/${checkout.json.orderId}/simulate-payment`, { token });
  check('payment settles via webhook path', paid.json?.status === 'PAID' && paid.json.siteActivated === true, JSON.stringify(paid.json));
  check('again: idempotent', (await call('POST', `/dev/orders/${checkout.json.orderId}/simulate-payment`, { token })).json?.status === 'PAID');
  check('receipt email sent', logContains(`receipt ${checkout.json.orderNumber}`));
  check('public: ACTIVE', (await call('GET', `/public/sites/${slug}`)).json?.state === 'ACTIVE');
  check('second checkout refused (already active)', (await call('POST', `/sites/${id}/activation/checkout`, { token })).status === 409);

  console.log('Webhooks & refunds (as JSMF)');
  const orderId = checkout.json.orderId;
  const paidPayment = await prisma.payment.findFirst({ where: { orderId } });
  const orderNow = async () => (await call('GET', `/orders/${orderId}`, { token })).json;
  check('forged webhook refused (400, not recorded)', (await webhook({ event: 'payment.captured', event_id: 'evt_forged', payload: {} }, { signature: 'deadbeef' })).status === 400);
  const capture = {
    event: 'payment.captured',
    event_id: eventId(),
    payload: { payment: { entity: { id: paidPayment.providerPaymentId, order_id: paidPayment.providerOrderId, amount: Number(paidPayment.amountMinor), currency: 'INR', method: 'upi', status: 'captured' } } },
  };
  const lateCapture = await webhook(capture);
  check('capture on an already-paid order: processed, no-op', lateCapture.status === 200 && lateCapture.json?.processed === true);
  check('same event redelivered: duplicate', (await webhook(capture)).json?.duplicate === true);
  const broken = { event: 'refund.processed', event_id: eventId(), payload: { refund: { entity: { amount: 100 } } } };
  check('event that fails → 5xx, so Razorpay redelivers', (await webhook(broken)).status === 500);
  check('redelivered failed event is retried, not called a duplicate', (await webhook(broken)).status === 500);
  check('failure recorded on the event row', Boolean((await prisma.paymentWebhookEvent.findFirst({ where: { eventId: broken.event_id } }))?.error));

  const total = Number(paidPayment.amountMinor);
  const refundEvent = (refundId, amount) => ({
    event: 'refund.processed',
    event_id: eventId(),
    payload: { refund: { entity: { id: refundId, payment_id: paidPayment.providerPaymentId, amount, currency: 'INR' } } },
  });
  const firstRefundId = `rfnd_smoke_${randomBytes(5).toString('hex')}`;
  check('partial refund processed', (await webhook(refundEvent(firstRefundId, 10000))).json?.processed === true);
  let state = await orderNow();
  check('partial refund: PARTIALLY_REFUNDED, site stays active', state?.status === 'PARTIALLY_REFUNDED' && state.siteActivated === true, JSON.stringify(state));
  await webhook(refundEvent(firstRefundId, 10000));
  check('same refund id in a new event counted once', (await prisma.refund.count({ where: { paymentId: paidPayment.id } })) === 1);
  await webhook(refundEvent(`rfnd_smoke_${randomBytes(5).toString('hex')}`, total - 10000));
  state = await orderNow();
  check('refunds adding up to the whole: REFUNDED, activation removed', state?.status === 'REFUNDED' && state.siteActivated === false, JSON.stringify(state));
  check('refund email sent', logContains(`Refund for order ${checkout.json.orderNumber}`));
  check('public: LOCKED again after refund', (await call('GET', `/public/sites/${slug}`)).json?.state === 'LOCKED');
  await webhook({ ...capture, event_id: eventId() });
  state = await orderNow();
  check('capture replayed after refund does not re-activate', state?.status === 'REFUNDED' && state.siteActivated === false);

  const again = await call('POST', `/sites/${id}/activation/checkout`, { token });
  check('can activate again after a refund', again.status === 201);
  check(
    'verify with a bad signature refused',
    (await call('POST', '/activation/verify', { token, body: { providerOrderId: again.json.providerOrderId, providerPaymentId: 'pay_smoke_x', signature: '0'.repeat(64) } })).status === 400,
  );
  // A crash between "Razorpay order created" and "payment row written": the
  // capture webhook rebuilds the row from the order id in Razorpay's notes.
  // Simulated with the one documented way past the no-hard-delete trigger
  // (scoped to this transaction) — the app itself never deletes.
  await prisma.$transaction([
    prisma.$executeRaw`SET LOCAL welcomeme.allow_hard_delete = 'on'`,
    prisma.payment.deleteMany({ where: { orderId: again.json.orderId } }),
  ]);
  const rebuilt = await webhook({
    event: 'payment.captured',
    event_id: eventId(),
    payload: { payment: { entity: { id: `pay_smoke_${randomBytes(5).toString('hex')}`, order_id: again.json.providerOrderId, amount: Number(again.json.amountMinor), currency: 'INR', method: 'card', status: 'captured' } } },
  });
  const repaid = (await call('GET', `/orders/${again.json.orderId}`, { token })).json;
  check('lost payment row rebuilt from Razorpay notes; second payment re-activates', rebuilt.status === 200 && repaid?.status === 'PAID' && repaid.siteActivated === true, JSON.stringify(repaid));

  console.log('Password reset');
  const before = await codeFor(email);
  check('forgot (unknown email answers the same)', (await call('POST', '/auth/password/forgot', { body: { email: 'nobody-here@example.com' } })).status === 200);
  check('forgot', (await call('POST', '/auth/password/forgot', { body: { email } })).status === 200);
  const resetCode = await codeFor(email, before);
  check('verify reset code', (await call('POST', '/auth/password/verify-code', { body: { email, code: resetCode } })).status === 200);
  const reset = await call('POST', '/auth/password/reset', { body: { email, code: resetCode, password: 'a-brand-new-password' } });
  check('reset signs in', reset.status === 200);
  check('old password refused', (await call('POST', '/auth/login', { body: { email, password } })).status === 401);
  check('new password works', (await call('POST', '/auth/login', { body: { email, password: 'a-brand-new-password' } })).status === 200);
  token = reset.json.tokens.accessToken;

  console.log('Legal documents & admin');
  for (const type of ['terms', 'privacy', 'refund', 'delivery', 'contact']) {
    const doc = await call('GET', `/legal/documents/${type}`);
    check(`public ${type} document`, doc.status === 200 && /^\d+\.\d+$/.test(doc.json?.version) && doc.json.sections.length > 0, JSON.stringify(doc.json)?.slice(0, 200));
  }
  check('unknown document type → 400', (await call('GET', '/legal/documents/cookies')).status === 400);
  check('non-admin cannot open the legal admin (403)', (await call('GET', '/admin/legal', { token })).status === 403);
  check('non-admin cannot change the price (403)', (await call('PUT', '/admin/pricing', { token, body: { amountMinor: '100' } })).status === 403);

  // ADMIN_EMAILS must include this address when the API is started for the smoke test.
  const adminEmail = 'smoke-admin@example.com';
  let adminLogin = await call('POST', '/auth/login', { body: { email: adminEmail, password } });
  if (adminLogin.status !== 200) {
    await call('POST', '/auth/signup/start', { body: { email: adminEmail, name: 'Smoke Admin', password } });
    adminLogin = await call('POST', '/auth/signup/verify', { body: { email: adminEmail, code: await codeFor(adminEmail) } });
    // Sign-up is limited to 4 a minute per IP; this was the run's 4th, and one more follows.
    await new Promise((resolve) => setTimeout(resolve, 61_000));
  }
  const admin = adminLogin.json?.tokens?.accessToken;
  check('ADMIN_EMAILS account is an admin', adminLogin.json?.user?.roles?.includes('ADMIN'), JSON.stringify(adminLogin.json?.user));
  const overview = await call('GET', '/admin/legal', { token: admin });
  check('admin overview lists all five documents', overview.status === 200 && overview.json?.documents?.length === 5, JSON.stringify(overview.json)?.slice(0, 200));
  const live = (await call('GET', '/legal/documents/contact')).json;
  const draft = await call('PUT', '/admin/legal/contact/draft', {
    token: admin,
    body: { title: live.title, sections: [...live.sections, { id: `smoke-${randomBytes(3).toString('hex')}`, heading: 'Smoke', body: 'Added by the smoke test.' }] },
  });
  check('admin saves a draft', draft.status === 200 && draft.json?.status === 'DRAFT', JSON.stringify(draft.json)?.slice(0, 200));
  check('public page unchanged by a draft', (await call('GET', '/legal/documents/contact')).json?.version === live.version);
  const legalPub = await call('POST', '/admin/legal/contact/draft/publish', { token: admin, body: { changeKind: 'MINOR', changeSummary: 'Smoke test section.' } });
  const [maj, min] = live.version.split('.').map(Number);
  check('publish assigns the next minor number', legalPub.status === 201 && legalPub.json?.version === `${maj}.${min + 1}`, JSON.stringify(legalPub.json)?.slice(0, 200));
  check('old version still readable by number', (await call('GET', `/legal/documents/contact/versions/${live.version}`)).json?.version === live.version);
  await call('PUT', '/admin/legal/contact/draft', { token: admin, body: { title: legalPub.json.title, sections: legalPub.json.sections } });
  check('identical draft cannot be published', (await call('POST', '/admin/legal/contact/draft/publish', { token: admin, body: { changeKind: 'MINOR', changeSummary: 'noop' } })).status === 400);
  const discarded = await call('DELETE', '/admin/legal/contact/draft', { token: admin });
  const discardedRows = await prisma.legalDocumentVersion.count({ where: { type: 'CONTACT', status: 'DRAFT', deletedAt: { not: null } } });
  check('discarding a draft keeps the row (soft)', discarded.status === 204 && discardedRows > 0);
  check(
    'database refuses to change a published version',
    await prisma.legalDocumentVersion.update({ where: { id: legalPub.json.id }, data: { title: 'tampered' } }).then(() => false, (e) => /cannot be changed/.test(String(e))),
  );
  check(
    'database refuses to edit an acceptance',
    await prisma.legalAcceptance.updateMany({ where: { user: { email } }, data: { ipAddress: '1.1.1.1' } }).then(() => false, (e) => /append-only/.test(String(e))),
  );
  const acceptances = await call('GET', `/admin/legal/acceptances?search=${encodeURIComponent(email)}`, { token: admin });
  check('admin sees the acceptance trail', acceptances.json?.total === 4, JSON.stringify(acceptances.json)?.slice(0, 200));
  const price = await call('GET', '/admin/pricing', { token: admin });
  check('admin reads the price', price.status === 200 && /^\d+$/.test(price.json?.amountMinor), JSON.stringify(price.json));
  const changed = await call('PUT', '/admin/pricing', { token: admin, body: { amountMinor: '29900' } });
  check('admin changes the price; public plan follows', changed.json?.amountMinor === '29900' && (await call('GET', '/activation/plan')).json?.amountMinor === '29900');
  await call('PUT', '/admin/pricing', { token: admin, body: { amountMinor: price.json.amountMinor } });
  check('price changes audited', (await prisma.auditLog.count({ where: { action: 'plan.price_changed', actorUserId: adminLogin.json.user.id } })) >= 2);
  check('price below ₹1 refused', (await call('PUT', '/admin/pricing', { token: admin, body: { amountMinor: '50' } })).status === 400);

  // The admin's ₹1 payment test (/test-a-payment): the real checkout, no site.
  check('non-admin cannot start a payment test (403)', (await call('POST', '/admin/payment-test/checkout', { token })).status === 403);
  const testCheckout = await call('POST', '/admin/payment-test/checkout', { token: admin });
  check('payment test checkout is ₹1', testCheckout.status === 201 && testCheckout.json?.amountMinor === '100' && testCheckout.json?.planName === 'Payment test', JSON.stringify(testCheckout.json));
  check('a second click resumes the same test order', (await call('POST', '/admin/payment-test/checkout', { token: admin })).json?.orderId === testCheckout.json?.orderId);
  const testPaid = await call('POST', `/dev/orders/${testCheckout.json.orderId}/simulate-payment`, { token: admin });
  check('test payment settles and activates nothing', testPaid.json?.status === 'PAID' && testPaid.json?.siteId === null && testPaid.json?.siteActivated === false, JSON.stringify(testPaid.json));
  check('no receipt email for a test payment', !logContains(`receipt ${testCheckout.json.orderNumber}`));
  const testList = await call('GET', '/admin/payment-test', { token: admin });
  const testRow = testList.json?.items?.find((r) => r.orderId === testCheckout.json.orderId);
  // Admin insights (the dashboard): read-only, ADMIN only, tests kept out of revenue.
  check('non-admin cannot open insights (403)', (await call('GET', '/admin/insights/overview', { token })).status === 403);
  const overviewNow = await call('GET', '/admin/insights/overview?range=7d', { token: admin });
  check(
    'insights overview: counts and a 7-day series',
    overviewNow.status === 200 && overviewNow.json?.series?.labels?.length === 7 && overviewNow.json.users.total >= 2 && overviewNow.json.paymentTests.paid >= 1,
    JSON.stringify(overviewNow.json)?.slice(0, 300),
  );
  check('insights refuses an unknown period (400)', (await call('GET', '/admin/insights/overview?range=forever', { token: admin })).status === 400);
  const ordersNoTests = await call('GET', '/admin/insights/payments?page=1&search=smoke-admin', { token: admin });
  const ordersWithTests = await call('GET', '/admin/insights/payments?page=1&search=smoke-admin&tests=true', { token: admin });
  check(
    'payments list hides ₹1 tests unless asked',
    !ordersNoTests.json?.items?.some((o) => o.orderId === testCheckout.json.orderId) && ordersWithTests.json?.items?.some((o) => o.orderId === testCheckout.json.orderId && o.isTest),
  );
  const adminTimeline = await call('GET', `/admin/insights/users/${adminLogin.json.user.id}`, { token: admin });
  check('user detail has a timeline', adminTimeline.status === 200 && adminTimeline.json?.timeline?.some((t) => t.what.startsWith('Signed up')), JSON.stringify(adminTimeline.json?.timeline?.slice(0, 3)));
  check('guest details never in insights', !JSON.stringify((await call('GET', '/admin/insights/sites?page=1', { token: admin })).json).includes('"phone"'));

  check('test payment listed with how it was recorded and its webhook', testRow?.status === 'PAID' && testRow.confirmedBy === 'webhook' && testRow.webhooks.length >= 1, JSON.stringify(testRow));

  console.log('Isolation & cleanup');
  const stranger = `smoke-other-${randomBytes(3).toString('hex')}@example.com`;
  await call('POST', '/auth/signup/start', { body: { email: stranger, password } });
  const strangerSession = await call('POST', '/auth/signup/verify', { body: { email: stranger, code: await codeFor(stranger) } });
  const strangerToken = strangerSession.json.tokens.accessToken;
  check("another user cannot read my site (404)", (await call('GET', `/sites/${id}`, { token: strangerToken })).status === 404);

  // Mandatory acceptance (the admin's switch). The stranger has accepted
  // nothing; the main user accepted Terms + Privacy at sign-up.
  check('acceptance optional by default: nobody blocked', (await call('GET', '/sites', { token: strangerToken })).status === 200);
  check('non-admin cannot flip the switch (403)', (await call('PUT', '/admin/legal/settings', { token, body: { acceptanceRequired: true } })).status === 403);
  const switchedOn = await call('PUT', '/admin/legal/settings', { token: admin, body: { acceptanceRequired: true } });
  try {
    check('admin makes acceptance mandatory', switchedOn.status === 200 && switchedOn.json?.enforced === true, JSON.stringify(switchedOn.json));
    check('admin overview shows it on', (await call('GET', '/admin/legal', { token: admin })).json?.enforced === true);
    const blocked = await call('GET', '/sites', { token: strangerToken });
    check(
      'user who has not accepted is refused (403 LEGAL_ACCEPTANCE_REQUIRED)',
      blocked.status === 403 && blocked.json?.code === 'LEGAL_ACCEPTANCE_REQUIRED' && blocked.json?.documents?.length === 2,
      JSON.stringify(blocked.json),
    );
    check('...but can still reach their account', (await call('GET', '/auth/me', { token: strangerToken })).status === 200);
    const owed = await call('GET', '/legal/me', { token: strangerToken });
    check('...and sees what is required', owed.json?.enforced === true && owed.json.documents.filter((d) => d.required).length === 2, JSON.stringify(owed.json)?.slice(0, 300));
    check('guests are never asked (public invitation still opens)', (await call('GET', `/public/sites/${slug}`, { token: strangerToken })).status === 200);
    check('user who accepted at sign-up is not blocked', (await call('GET', '/sites', { token })).status === 200);
    const gave = await call('POST', '/legal/accept', { token: strangerToken, body: { documents: ['TERMS', 'PRIVACY'], context: 'SIGNUP' } });
    check('accepting lets them straight in', gave.status === 201 && (await call('GET', '/sites', { token: strangerToken })).status === 200);
  } finally {
    const off = await call('PUT', '/admin/legal/settings', { token: admin, body: { acceptanceRequired: false } });
    check('admin makes acceptance optional again', off.json?.enforced === false, JSON.stringify(off.json));
  }
  check('switch changes audited', (await prisma.auditLog.count({ where: { action: 'setting.changed', entityId: 'legal.acceptance_required', actorUserId: adminLogin.json.user.id } })) >= 2);
  check('database refuses to delete a setting', await prisma.platformSetting.deleteMany({}).then(() => false, () => true));
  check('delete site', (await call('DELETE', `/sites/${id}`, { token })).status === 204);
  check('deleted site gone publicly', (await call('GET', `/public/sites/${slug}`)).status === 404);
  const orders = await prisma.order.findMany({ where: { user: { email } } });
  check('orders kept after site delete, still linked to the site', orders.length === 3 && orders.every((o) => o.siteId === id));
  const kept = await prisma.site.findUnique({ where: { id }, include: { media: true, rsvps: true } });
  check(
    'site soft-deleted: row, replies and photos kept; photos moved to the private bucket',
    Boolean(kept?.deletedAt) && kept.rsvps.length > 0 && kept.media.length > 0 && kept.media.every((m) => m.deletedAt && m.objectKey.startsWith('trash/')),
    JSON.stringify(kept?.media.map((m) => ({ deletedAt: m.deletedAt, bucket: m.bucket, key: m.objectKey }))),
  );
  check('deleted site keeps its address', (await call('GET', `/sites/slug-check?slug=${slug}`, { token })).json?.available === false);
  const trail = await prisma.auditLog.findMany({ where: { entityId: { in: [id, ...orders.map((o) => o.id), ...(kept?.media.map((m) => m.id) ?? [])] } } });
  const actions = new Set(trail.map((t) => t.action));
  check('audit trail: payment, refund and delete recorded', ['order.paid', 'order.refunded', 'site.deleted', 'media.deleted'].every((a) => actions.has(a)), [...actions].join(','));
  check(
    'database refuses a hard delete',
    await prisma.site.delete({ where: { id } }).then(() => false, (e) => /Hard delete refused/.test(String(e))),
  );
} catch (error) {
  failures.push(`crashed: ${error instanceof Error ? error.message : String(error)}`);
  console.error(error);
} finally {
  await prisma.$disconnect();
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exitCode = 1;
}
