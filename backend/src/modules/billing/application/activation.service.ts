import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AuditActor, OrderStatus, PaymentStatus, Prisma, SiteStatus, type Order, type Payment } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { AuditService } from '../../../shared/audit/audit.service';
import { activity, activityError } from '../../../shared/logging/activity';
import { errorSummary } from '../../../shared/logging/safe-fields';
import { redactSecrets } from '../../../shared/logging/redact';
import { MailService } from '../../../shared/mail/application/mail.service';
import { activationReceiptEmail, formatRupees, refundEmail } from '../../../shared/mail/templates/site-templates';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PaymentProvider, type PaymentWebhookEvent } from '../../payments/domain/payment-provider.port';
import { SiteUrls } from '../../sites/application/site-urls';
import { SitesService } from '../../sites/application/sites.service';
import { PAYMENT_TEST_PLAN_KEY } from '../domain/plans';

export function orderNumberOf(order: Pick<Order, 'number'>): string {
  return `WM-${String(order.number).padStart(6, '0')}`;
}

/**
 * A provider order WelcomeMe did not create. A Razorpay webhook receives every
 * event on the account, so if WelcomeMe and JSMF ever share one account, each
 * app's webhook sees the other's payments. Those are acknowledged and ignored —
 * never failed: a failure makes Razorpay retry, and a webhook that keeps failing
 * gets disabled, taking real settlements down with it. (JSMF does the same.)
 */
export class ForeignProviderOrderError extends Error {}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface CheckoutSession {
  orderId: string;
  orderNumber: string;
  /** Razorpay order id, for the Checkout widget's `order_id`. */
  providerOrderId: string;
  /** The publishable key — never the secret. */
  keyId: string;
  /** Minor units as a string (BigInt-safe), e.g. "49900". */
  amountMinor: string;
  currency: string;
  driver: 'razorpay' | 'stub';
  planName: string;
  prefill: { name: string; email: string };
}

export interface OrderView {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  siteId: string | null;
  siteActivated: boolean;
}

type SettleSource = 'checkout' | 'webhook' | 'reconciliation';

/** A pending order this recent is handed back instead of opening a second one (double clicks, a reopened tab). */
const REUSE_PENDING_ORDER_MS = 30 * 60_000;


/**
 * The one-time activation payment — modelled on JSMF's PaymentService, which
 * has been taking real Razorpay payments.
 *
 * Three independent paths can learn that money arrived, and all three end in
 * the same idempotent `settle`:
 *
 *   1. checkout — the browser's success callback, verified by signature and
 *                 then confirmed with the provider (fast feedback);
 *   2. webhook  — Razorpay's `payment.captured` (the authority: works even if
 *                 the buyer closed the tab);
 *   3. sweep    — reconciliation asks the provider about pending orders no
 *                 webhook reported (the safety net).
 *
 * `settle` moves the order to PAID with a conditional update, so whichever path
 * arrives first activates the site and sends the receipt, and the others are
 * no-ops. Nothing trusts a client's claim that it paid.
 */
@Injectable()
export class ActivationService {
  private readonly logger = new Logger(ActivationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly provider: PaymentProvider,
    private readonly sites: SitesService,
    private readonly urls: SiteUrls,
    private readonly mail: MailService,
    private readonly config: AppConfig,
    private readonly audit: AuditService,
  ) {}

  /** What activation costs right now, for the dashboard's price label. */
  async currentPlan() {
    const plan = await this.prisma.plan.findFirst({
      where: { key: this.config.get('ACTIVATION_PLAN_KEY'), isActive: true },
    });
    if (!plan) throw new ServiceUnavailableException('Activation is not available right now. Please try again later.');
    return plan;
  }

  /**
   * Whether an open provider order can be handed back for reuse: the provider
   * must still know it under the keys in use now, for the same amount. After a
   * switch from test to live keys, a pending test-mode order is unknown to
   * the live account and Razorpay's checkout fails with "Something went
   * wrong" — so it is skipped and a fresh order made instead. Any doubt
   * (including the provider being unreachable) means "don't reuse": the worst
   * case is a second pending order, which simply expires.
   */
  private async providerStillHas(providerOrderId: string, order: { amountMinor: bigint; currency: string; id: string }): Promise<boolean> {
    try {
      const held = await this.provider.fetchOrder(providerOrderId);
      if (held.amountMinor === order.amountMinor && held.currency === order.currency) return true;
      activity(this.logger, 'checkout.reuse_skipped', { orderId: order.id, reason: 'amount differs at the provider' });
    } catch (error) {
      activity(this.logger, 'checkout.reuse_skipped', {
        orderId: order.id,
        reason: error instanceof Error ? error.message.slice(0, 200) : 'unknown',
      });
    }
    return false;
  }

  async startCheckout(user: { id: string; name: string; email: string }, siteId: string): Promise<CheckoutSession> {
    const site = await this.sites.findOwnedOrThrow(user.id, siteId);
    if (site.activatedAt) throw new ConflictException('This invitation is already activated.');
    if (site.status !== SiteStatus.PUBLISHED && !site.firstPublishedAt) {
      throw new BadRequestException('Publish your invitation first, then activate it.');
    }

    const plan = await this.currentPlan();
    return this.openCheckout(user, plan, { id: site.id, slug: site.slug });
  }

  /** Starts (or resumes) the admin's ₹1 payment test. See PAYMENT_TEST_PLAN_KEY. */
  async startTestCheckout(user: { id: string; name: string; email: string }): Promise<CheckoutSession> {
    const plan = await this.prisma.plan.findUnique({ where: { key: PAYMENT_TEST_PLAN_KEY } });
    if (!plan) throw new ServiceUnavailableException('The payment test is not set up yet. Restart the API to sync its plan.');
    return this.openCheckout(user, plan, null);
  }

  /**
   * The order and provider order behind a checkout, shared by activation and
   * the payment test so the test exercises exactly the code real buyers use.
   */
  private async openCheckout(
    user: { id: string; name: string; email: string },
    plan: { id: string; name: string; amountMinor: bigint; currency: string },
    site: { id: string; slug: string } | null,
  ): Promise<CheckoutSession> {
    // A second click, or the same buyer coming back within half an hour, gets
    // the checkout already open — one Razorpay order per intent, so the same
    // site is not paid for twice by accident.
    const reusable = await this.prisma.order.findFirst({
      where: {
        siteId: site?.id ?? null,
        planId: plan.id,
        userId: user.id,
        status: OrderStatus.PENDING,
        amountMinor: plan.amountMinor,
        currency: plan.currency,
        createdAt: { gt: new Date(Date.now() - REUSE_PENDING_ORDER_MS) },
      },
      include: { payments: { where: { status: PaymentStatus.CREATED, provider: this.provider.name }, orderBy: { createdAt: 'desc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    });
    const open = reusable?.payments[0];
    if (reusable && open && (await this.providerStillHas(open.providerOrderId, reusable))) {
      activity(this.logger, 'checkout.reused', { orderNumber: orderNumberOf(reusable), siteId: site?.id ?? null, userId: user.id });
      return {
        orderId: reusable.id,
        orderNumber: orderNumberOf(reusable),
        providerOrderId: open.providerOrderId,
        keyId: this.provider.checkoutKeyId,
        amountMinor: reusable.amountMinor.toString(),
        currency: reusable.currency,
        driver: this.config.get('PAYMENT_DRIVER'),
        planName: reusable.planName,
        prefill: { name: user.name, email: user.email },
      };
    }

    // The order row exists before the provider is contacted, so a provider
    // order can never exist without a local record of what it was for. Price,
    // plan and buyer are snapshots: later changes never rewrite this order.
    const order = await this.prisma.order.create({
      data: {
        userId: user.id,
        siteId: site?.id ?? null,
        planId: plan.id,
        planName: plan.name,
        buyerName: user.name,
        buyerEmail: user.email,
        subtotalMinor: plan.amountMinor,
        discountMinor: 0n,
        taxMinor: 0n,
        amountMinor: plan.amountMinor,
        currency: plan.currency,
      },
    });
    const orderNumber = orderNumberOf(order);

    let providerOrder: Awaited<ReturnType<PaymentProvider['createOrder']>>;
    try {
      providerOrder = await this.provider.createOrder({
        orderId: order.id,
        orderNumber,
        amountMinor: order.amountMinor,
        currency: order.currency,
        customerEmail: user.email,
        notes: site ? { site_id: site.id, site_slug: site.slug } : { purpose: 'payment_test' },
      });
    } catch (error) {
      // The buyer sees "could not start the payment"; this line says why —
      // wrong keys, Razorpay down, a network timeout.
      activity(
        this.logger,
        'checkout.provider_error',
        { orderNumber, userId: user.id, siteId: site?.id ?? null, reason: error instanceof Error ? error.message : String(error) },
        'error',
      );
      throw error;
    }

    await this.prisma.payment.create({
      data: {
        orderId: order.id,
        provider: providerOrder.provider,
        providerOrderId: providerOrder.providerOrderId,
        amountMinor: providerOrder.amountMinor,
        currency: providerOrder.currency,
      },
    });

    activity(this.logger, 'checkout.started', {
      orderNumber,
      siteId: site?.id ?? null,
      userId: user.id,
      amountMinor: order.amountMinor,
      providerOrderId: providerOrder.providerOrderId,
    });

    return {
      orderId: order.id,
      orderNumber,
      providerOrderId: providerOrder.providerOrderId,
      keyId: providerOrder.checkoutKeyId,
      amountMinor: order.amountMinor.toString(),
      currency: order.currency,
      driver: this.config.get('PAYMENT_DRIVER'),
      planName: plan.name,
      prefill: { name: user.name, email: user.email },
    };
  }

  /**
   * The browser's success callback. It exists to unlock the page promptly and
   * is deliberately not the authority — the webhook is, because a buyer who
   * closes the tab after paying never sends this. The signature proves Razorpay
   * produced the payment id for this order; the provider is then asked what
   * actually happened, so a valid-but-uncaptured payment is never taken as paid.
   */
  async verifyCheckout(
    userId: string,
    input: { providerOrderId: string; providerPaymentId: string; signature: string },
  ): Promise<OrderView> {
    if (!this.provider.verifyCheckoutSignature(input)) {
      activity(this.logger, 'checkout.signature_invalid', { userId, providerOrderId: input.providerOrderId }, 'warn');
      throw new BadRequestException('We could not verify that payment. If money was taken, it will be confirmed shortly.');
    }

    const payment = await this.prisma.payment.findUnique({ where: { providerOrderId: input.providerOrderId }, include: { order: true } });
    // A valid signature proves the payment is genuine, not that the caller is
    // the buyer — without this, anyone holding one could settle another's order.
    if (!payment || payment.order.userId !== userId) {
      activity(this.logger, 'checkout.verify_rejected', { userId, providerOrderId: input.providerOrderId }, 'warn');
      throw new NotFoundException('Order not found');
    }

    const remote = await this.provider.fetchPayment(input.providerPaymentId);
    if (remote.providerOrderId && remote.providerOrderId !== input.providerOrderId) {
      throw new BadRequestException('That payment belongs to a different order.');
    }

    if (remote.status === 'CAPTURED') {
      await this.settle(
        payment,
        { providerPaymentId: remote.providerPaymentId, amountMinor: remote.amountMinor, currency: remote.currency, method: remote.method },
        'checkout',
      );
    } else if (remote.status === 'AUTHORIZED') {
      // Auto-capture is requested per order; the webhook finishes this in moments.
      await this.prisma.payment.updateMany({
        where: { id: payment.id, status: PaymentStatus.CREATED },
        data: { status: PaymentStatus.AUTHORIZED, providerPaymentId: remote.providerPaymentId, method: remote.method },
      });
    }

    return this.orderView(userId, payment.orderId);
  }

  async orderView(userId: string, orderId: string): Promise<OrderView> {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { site: { select: { activatedAt: true } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    return {
      orderId: order.id,
      orderNumber: orderNumberOf(order),
      status: order.status,
      siteId: order.siteId,
      siteActivated: Boolean(order.site?.activatedAt),
    };
  }

  /**
   * Razorpay webhook. Returns whether the event was newly processed; an
   * already-processed event is a success, not an error — providers retry by
   * design. A failure is thrown (→ 5xx) so Razorpay redelivers it, and the
   * redelivery is the retry.
   */
  async handleWebhook(rawBody: Buffer, headers: Record<string, string>): Promise<{ processed: boolean; duplicate: boolean }> {
    const verification = this.provider.verifyWebhook(rawBody, headers);
    if (!verification.signatureValid) {
      // Deliberately not recorded: the UNIQUE event id is the idempotency
      // mechanism, and storing a forged id would make the genuine delivery look
      // like a duplicate. A 400 makes a wrong webhook secret show up as failed
      // deliveries in the Razorpay dashboard instead of passing silently.
      activity(this.logger, 'webhook.rejected', { reason: verification.reason }, 'warn');
      throw new BadRequestException('Invalid webhook signature.');
    }
    const event = verification.event;

    activity(this.logger, 'webhook.received', {
      eventId: event.eventId,
      eventType: event.eventType,
      providerOrderId: event.providerOrderId,
      providerPaymentId: event.providerPaymentId,
    });

    const key = { provider_eventId: { provider: this.provider.name, eventId: event.eventId } };
    try {
      await this.prisma.paymentWebhookEvent.create({
        data: {
          provider: this.provider.name,
          eventId: event.eventId,
          eventType: event.eventType,
          payload: event.payload as Prisma.InputJsonValue,
        },
      });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error;

      // Seen before. Only a *processed* event is a true duplicate: one that
      // failed (or crashed mid-way) must be retried, because Razorpay's
      // redelivery is the retry. Every handler below is idempotent.
      const seen = await this.prisma.paymentWebhookEvent.findUnique({ where: key, select: { processedAt: true } });
      if (seen?.processedAt) return { processed: false, duplicate: true };
      activity(this.logger, 'webhook.retrying', { eventId: event.eventId, eventType: event.eventType }, 'warn');
    }

    try {
      await this.applyEvent(event);
      await this.prisma.paymentWebhookEvent.update({ where: key, data: { processedAt: new Date(), error: null } });
      return { processed: true, duplicate: false };
    } catch (cause) {
      const reason = cause instanceof Error ? cause.message : String(cause);
      // The row stays with the reason, so a failure is visible and replayable
      // rather than vanishing into a log line.
      await this.prisma.paymentWebhookEvent.update({ where: key, data: { error: reason.slice(0, 1000) } });
      activityError(this.logger, 'webhook.failed', cause, {
        eventId: event.eventId,
        eventType: event.eventType,
        providerOrderId: event.providerOrderId,
      });
      throw cause;
    }
  }

  private async applyEvent(event: PaymentWebhookEvent): Promise<void> {
    switch (event.normalizedType) {
      case 'PAYMENT_CAPTURED': {
        if (!event.providerOrderId) {
          // Every WelcomeMe checkout creates a Razorpay order first.
          activity(this.logger, 'webhook.foreign_payment_ignored', { eventId: event.eventId, reason: 'no order id on the payment' }, 'warn');
          return;
        }
        if (!event.providerPaymentId) throw new Error('Capture event is missing its payment id');

        let payment: Payment;
        try {
          payment = await this.ensurePaymentRecord(event.providerOrderId);
        } catch (error) {
          if (!(error instanceof ForeignProviderOrderError)) throw error;
          activity(
            this.logger,
            'webhook.foreign_payment_ignored',
            { eventId: event.eventId, providerOrderId: event.providerOrderId, reason: errorSummary(error, redactSecrets) },
            'warn',
          );
          return;
        }

        await this.settle(
          payment,
          {
            providerPaymentId: event.providerPaymentId,
            amountMinor: event.amountMinor ?? payment.amountMinor,
            currency: event.currency ?? payment.currency,
            method: event.method,
            raw: event.payload,
          },
          'webhook',
        );
        return;
      }

      case 'PAYMENT_AUTHORIZED': {
        // Grants nothing — the money is only held. Capture is what means paid.
        if (!event.providerOrderId) return;
        await this.prisma.payment.updateMany({
          where: { providerOrderId: event.providerOrderId, status: PaymentStatus.CREATED },
          data: { status: PaymentStatus.AUTHORIZED, providerPaymentId: event.providerPaymentId, method: event.method },
        });
        return;
      }

      case 'PAYMENT_FAILED': {
        // Recorded, not final: Razorpay lets the buyer retry inside the same
        // checkout (same order), so a failed card is often followed by a
        // captured UPI payment. The order stays PENDING, which is also what
        // reconciliation looks at. Conditional, so a failure delivered after
        // the capture cannot undo it.
        if (!event.providerOrderId) return;
        await this.prisma.payment.updateMany({
          where: { providerOrderId: event.providerOrderId, status: { in: [PaymentStatus.CREATED, PaymentStatus.AUTHORIZED, PaymentStatus.FAILED] } },
          data: {
            status: PaymentStatus.FAILED,
            errorCode: event.errorCode?.slice(0, 100),
            errorDescription: event.errorDescription?.slice(0, 500),
          },
        });
        activity(
          this.logger,
          'payment.failed',
          {
            providerOrderId: event.providerOrderId,
            errorCode: event.errorCode,
            errorDescription: event.errorDescription ? redactSecrets(event.errorDescription).slice(0, 200) : undefined,
          },
          'warn',
        );
        return;
      }

      case 'REFUND_PROCESSED':
        await this.applyRefund(event);
        return;

      default:
        return;
    }
  }

  /**
   * Guarantees a local `payments` row for a provider order, rebuilding it from
   * the provider if there is none — as JSMF does. Checkout writes the order,
   * calls Razorpay, and only then writes the payment row; a crash in that gap
   * would otherwise leave a capture the webhook can never match. The link is
   * recoverable because `createOrder` puts our order id in Razorpay's `notes`.
   */
  private async ensurePaymentRecord(providerOrderId: string): Promise<Payment> {
    const existing = await this.prisma.payment.findUnique({ where: { providerOrderId } });
    if (existing) return existing;

    const providerOrder = await this.provider.fetchOrder(providerOrderId);
    const localOrderId = providerOrder.notes?.welcomeme_order_id;
    if (!localOrderId || !UUID.test(localOrderId)) {
      throw new ForeignProviderOrderError(`Provider order ${providerOrderId} carries no welcomeme_order_id — not a WelcomeMe checkout`);
    }

    activity(this.logger, 'payment.record_rebuilt', { providerOrderId }, 'warn');

    return this.prisma.$transaction(async (tx) => {
      // provider_order_id is UNIQUE, but locking the order first makes two
      // simultaneous rebuilds (webhook + browser callback) wait for each other
      // instead of one failing on the constraint.
      const [order] = await tx.$queryRaw<{ id: string; amount_minor: bigint; currency: string }[]>`
        SELECT id, amount_minor, currency FROM orders WHERE id = ${localOrderId}::uuid FOR UPDATE
      `;
      if (!order) {
        // Another WelcomeMe environment on the same Razorpay account (e.g. a
        // staging copy using the test keys).
        throw new ForeignProviderOrderError(`Provider order ${providerOrderId} names order ${localOrderId}, which is not in this database`);
      }

      const raced = await tx.payment.findUnique({ where: { providerOrderId } });
      if (raced) return raced;

      // The amount comes from our order, never the provider's copy; this only
      // asserts they agree.
      if (providerOrder.amountMinor !== order.amount_minor) {
        throw new Error(
          `Amount mismatch rebuilding ${providerOrderId}: order ${localOrderId} is ${order.amount_minor}, provider says ${providerOrder.amountMinor}`,
        );
      }

      return tx.payment.create({
        data: {
          orderId: order.id,
          provider: this.provider.name,
          providerOrderId,
          amountMinor: order.amount_minor,
          currency: order.currency,
        },
      });
    });
  }

  /**
   * Marks a payment captured, its order paid and its site activated — once.
   * The amount is checked against what the order agreed to charge: a capture
   * for anything else (a tampered checkout) activates nothing.
   */
  async settle(
    payment: Payment,
    capture: { providerPaymentId: string | null; amountMinor: bigint; currency: string; method?: string; raw?: unknown },
    source: SettleSource,
  ): Promise<boolean> {
    const order = await this.prisma.order.findUnique({ where: { id: payment.orderId } });
    if (!order) return false;
    const raw = capture.raw === undefined ? undefined : (capture.raw as Prisma.InputJsonValue);

    if (capture.amountMinor !== order.amountMinor || capture.currency !== order.currency) {
      // Money arrived, but not what this order agreed to: activate nothing,
      // yet keep every fact — the provider payment id (so a refund can be
      // matched later), the raw payload, and a flag for a person to act on.
      const expected = `${order.amountMinor} ${order.currency}`;
      const captured = `${capture.amountMinor} ${capture.currency}`;
      await this.prisma.$transaction(async (tx) => {
        await tx.payment.updateMany({
          where: { id: payment.id, providerPaymentId: null },
          data: { providerPaymentId: capture.providerPaymentId ?? undefined },
        });
        await tx.payment.update({
          where: { id: payment.id },
          data: { method: capture.method ?? undefined, rawResponse: raw, errorCode: 'AMOUNT_MISMATCH', errorDescription: `expected ${expected}, captured ${captured}` },
        });
        await tx.order.update({
          where: { id: order.id },
          data: { needsReview: true, reviewReason: `Captured ${captured} but the order is for ${expected}: refund or reconcile by hand.` },
        });
        await this.audit.record(
          {
            actor: AuditActor.PROVIDER,
            action: 'payment.amount_mismatch',
            entityType: 'order',
            entityId: order.id,
            data: { orderNumber: orderNumberOf(order), expected, captured, providerPaymentId: capture.providerPaymentId, source },
          },
          tx,
        );
      });
      activity(
        this.logger,
        'payment.amount_mismatch',
        { orderNumber: orderNumberOf(order), expected, captured, source },
        'error',
      );
      return false;
    }

    // Refunded already: a capture replayed after the refund (a redelivery, or
    // the reconciliation sweep) must neither mark the payment captured again
    // nor re-activate the site the refund deactivated.
    if (
      order.status === OrderStatus.REFUNDED ||
      order.status === OrderStatus.PARTIALLY_REFUNDED ||
      payment.status === PaymentStatus.REFUNDED
    ) {
      activity(this.logger, 'payment.settlement_ignored', { orderNumber: orderNumberOf(order), source, reason: 'already refunded' }, 'warn');
      return false;
    }

    const now = new Date();
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.payment.updateMany({
        where: { id: payment.id, status: { notIn: [PaymentStatus.CAPTURED, PaymentStatus.REFUNDED] } },
        data: {
          status: PaymentStatus.CAPTURED,
          providerPaymentId: capture.providerPaymentId ?? undefined,
          method: capture.method ?? undefined,
          capturedAt: now,
          rawResponse: raw,
        },
      });

      // Conditional, and the row count decides who announces the payment. The
      // webhook and the browser callback routinely arrive together; the status
      // in the WHERE takes the row lock, so the second one re-evaluates against
      // the committed PAID row and matches nothing.
      const flipped = await tx.order.updateMany({
        where: { id: order.id, status: { in: [OrderStatus.PENDING, OrderStatus.EXPIRED, OrderStatus.FAILED] } },
        data: { status: OrderStatus.PAID, paidAt: now },
      });
      if (flipped.count !== 1) return null;

      let alreadyActive = false;
      let siteDeleted = false;
      if (order.siteId) {
        const activated = await tx.site.updateMany({
          where: { id: order.siteId, activatedAt: null },
          data: { activatedAt: now, activationOrderId: order.id },
        });
        alreadyActive = activated.count === 0;
        const site = await tx.site.findUnique({ where: { id: order.siteId }, select: { deletedAt: true } });
        siteDeleted = Boolean(site?.deletedAt);
      }

      // Paid, but something needs a person: the site was already active (two
      // tabs, two payments) or the owner had deleted it. Both are refundable;
      // neither is lost, because the order is flagged rather than ignored.
      const review = alreadyActive
        ? 'Paid for a site another order had already activated: refund this one.'
        : siteDeleted
          ? 'Paid for a site its owner had deleted: refund, or restore the site.'
          : null;
      if (review) await tx.order.update({ where: { id: order.id }, data: { needsReview: true, reviewReason: review } });

      await this.audit.record(
        {
          actor: source === 'checkout' ? AuditActor.USER : AuditActor.PROVIDER,
          actorUserId: source === 'checkout' ? order.userId : null,
          action: 'order.paid',
          entityType: 'order',
          entityId: order.id,
          data: {
            orderNumber: orderNumberOf(order),
            siteId: order.siteId,
            amountMinor: order.amountMinor,
            currency: order.currency,
            providerPaymentId: capture.providerPaymentId,
            method: capture.method,
            via: source,
            activatedSite: Boolean(order.siteId) && !alreadyActive,
            review,
          },
        },
        tx,
      );
      return { alreadyActive };
    });

    if (!result) return false;

    activity(this.logger, 'payment.settled', {
      orderNumber: orderNumberOf(order),
      siteId: order.siteId,
      amountMinor: order.amountMinor,
      providerPaymentId: capture.providerPaymentId,
      method: capture.method,
      via: source,
    });
    if (result.alreadyActive) {
      // Two tabs, two payments: the site was activated by another order first.
      // Nothing is lost, but this order should be refunded from the Razorpay
      // dashboard (the refund webhook will then record it).
      activity(this.logger, 'payment.duplicate_activation', { orderNumber: orderNumberOf(order), siteId: order.siteId }, 'warn');
    }

    // After the commit, never inside it: this is an HTTP call to the mail
    // provider, and the receipt must not go out until the payment is durable.
    await this.sendReceipt(order.id);
    return true;
  }

  private async sendReceipt(orderId: string): Promise<void> {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: { user: true, site: true } });
    if (!order?.site) return;

    const message = activationReceiptEmail({
      ownerName: order.user.name,
      siteTitle: order.site.title,
      orderNumber: orderNumberOf(order),
      amount: formatRupees(order.amountMinor, order.currency),
      publicUrl: this.urls.publicUrl(order.site.slug),
    });
    // Best effort: the activation already happened; a bounced receipt must not undo it.
    const receipt = await this.mail.sendBestEffort({ to: { email: order.user.email, name: order.user.name }, ...message, tag: 'activation-receipt' });
    if (!receipt.delivered) {
      activity(this.logger, 'payment.receipt_not_delivered', { orderNumber: orderNumberOf(order), siteId: order.siteId, reason: receipt.reason }, 'warn');
    }
  }

  /**
   * A refund issued in the Razorpay dashboard (WelcomeMe has no refund screen
   * yet). As in JSMF: partial refunds take nothing away — someone still out of
   * pocket keeps what they paid for — and only refunds that together cover the
   * whole payment remove the activation.
   */
  private async applyRefund(event: PaymentWebhookEvent): Promise<void> {
    if (!event.providerRefundId || !event.providerPaymentId) {
      throw new Error('Refund event is missing its refund or payment id');
    }

    const payment = await this.prisma.payment.findUnique({
      where: { providerPaymentId: event.providerPaymentId },
      include: { order: true },
    });
    if (!payment) {
      // Every captured WelcomeMe payment has its payment id recorded at
      // settlement, so this is another app's refund on a shared account.
      activity(
        this.logger,
        'webhook.foreign_refund_ignored',
        { eventId: event.eventId, providerPaymentId: event.providerPaymentId, providerRefundId: event.providerRefundId },
        'warn',
      );
      return;
    }
    const providerRefundId = event.providerRefundId;

    const outcome = await this.prisma.$transaction(async (tx) => {
      // Serialises refunds on one payment, so two refund events arriving
      // together cannot both read "not refunded in full yet".
      await tx.$queryRaw`SELECT id FROM payments WHERE id = ${payment.id}::uuid FOR UPDATE`;

      if (await tx.refund.findUnique({ where: { providerRefundId }, select: { id: true } })) return null;

      await tx.refund.create({
        data: {
          paymentId: payment.id,
          orderId: payment.orderId,
          providerRefundId,
          // The refund's own amount, never the payment's.
          amountMinor: event.refundAmountMinor ?? payment.amountMinor,
          payload: event.payload as Prisma.InputJsonValue,
        },
      });

      const returned = await tx.refund.aggregate({ where: { paymentId: payment.id }, _sum: { amountMinor: true } });
      const total = returned._sum.amountMinor ?? 0n;

      if (total < payment.amountMinor) {
        await tx.order.updateMany({
          where: { id: payment.orderId, status: OrderStatus.PAID },
          data: { status: OrderStatus.PARTIALLY_REFUNDED },
        });
        return { full: false, total, activationRemoved: false };
      }

      await tx.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.REFUNDED } });
      await tx.order.update({ where: { id: payment.orderId }, data: { status: OrderStatus.REFUNDED } });

      // Only when no other paid order keeps the site active — a site paid for
      // twice (two tabs) loses nothing when the duplicate is refunded.
      let activationRemoved = false;
      const siteId = payment.order.siteId;
      if (siteId) {
        const otherPaid = await tx.order.count({
          where: {
            siteId,
            id: { not: payment.orderId },
            status: { in: [OrderStatus.PAID, OrderStatus.PARTIALLY_REFUNDED] },
          },
        });
        if (otherPaid === 0) {
          const removed = await tx.site.updateMany({
            where: { id: siteId, activatedAt: { not: null } },
            data: { activatedAt: null, activationOrderId: null },
          });
          activationRemoved = removed.count === 1;
        }
      }
      return { full: true, total, activationRemoved };
    });

    if (!outcome) return;

    await this.audit.record({
      actor: AuditActor.PROVIDER,
      action: outcome.full ? 'order.refunded' : 'order.partially_refunded',
      entityType: 'order',
      entityId: payment.orderId,
      data: {
        orderNumber: orderNumberOf(payment.order),
        siteId: payment.order.siteId,
        refundedMinor: outcome.total,
        providerRefundId,
        activationRemoved: outcome.activationRemoved,
      },
    });

    activity(
      this.logger,
      outcome.full ? 'order.refunded' : 'order.partially_refunded',
      {
        orderNumber: orderNumberOf(payment.order),
        siteId: payment.order.siteId,
        refundedMinor: outcome.total,
        providerRefundId,
        activationRemoved: outcome.activationRemoved,
      },
      'warn',
    );

    if (outcome.full) await this.sendRefundNotice(payment.orderId, outcome.total, outcome.activationRemoved);
  }

  /** Best effort, like the receipt: the refund has happened whatever the mail provider says. */
  private async sendRefundNotice(orderId: string, refundedMinor: bigint, activationRemoved: boolean): Promise<void> {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: { user: true, site: true } });
    if (!order || refundedMinor <= 0n) return;

    const message = refundEmail({
      ownerName: order.user.name,
      siteTitle: order.site?.title ?? null,
      orderNumber: orderNumberOf(order),
      amount: formatRupees(refundedMinor, order.currency),
      activationRemoved,
      dashboardUrl: order.siteId ? this.urls.dashboardUrl(order.siteId) : this.urls.dashboardHomeUrl(),
    });
    const confirmation = await this.mail.sendBestEffort({ to: { email: order.user.email, name: order.user.name }, ...message, tag: 'refund-confirmation' });
    if (!confirmation.delivered) {
      activity(this.logger, 'payment.refund_email_not_delivered', { orderNumber: orderNumberOf(order), reason: confirmation.reason }, 'warn');
    }
  }

  /**
   * The safety net: asks the provider about pending orders that no webhook
   * settled — the webhook can be misconfigured or unreachable, and if the buyer
   * also closed the tab nothing else would notice. Orders past the give-up
   * window with no capture are marked EXPIRED (a late capture still settles them).
   */
  async reconcile(): Promise<{ checked: number; settled: number; expired: number; errored: number }> {
    if (!this.config.get('PAYMENT_RECONCILIATION_ENABLED')) return { checked: 0, settled: 0, expired: 0, errored: 0 };

    const now = Date.now();
    const staleBefore = new Date(now - this.config.get('PAYMENT_RECONCILIATION_STALE_AFTER_MINUTES') * 60_000);
    const giveUpBefore = new Date(now - this.config.get('PAYMENT_RECONCILIATION_GIVE_UP_AFTER_HOURS') * 3_600_000);

    const orders = await this.prisma.order.findMany({
      where: { status: OrderStatus.PENDING, createdAt: { lt: staleBefore } },
      include: { payments: true },
      orderBy: { createdAt: 'asc' },
      take: this.config.get('PAYMENT_RECONCILIATION_BATCH_SIZE'),
    });

    let settled = 0;
    let expired = 0;
    let errored = 0;

    for (const order of orders) {
      try {
        let captured = false;
        for (const payment of order.payments) {
          const remote = (await this.provider.fetchPaymentsForOrder(payment.providerOrderId)).find(
            (candidate) => candidate.status === 'CAPTURED',
          );
          if (remote) {
            captured = true;
            activity(this.logger, 'reconciliation.capture_found', { orderNumber: orderNumberOf(order) }, 'warn');
            if (
              await this.settle(
                payment,
                { providerPaymentId: remote.providerPaymentId, amountMinor: remote.amountMinor, currency: remote.currency, method: remote.method },
                'reconciliation',
              )
            ) {
              settled += 1;
            }
            break;
          }
        }

        if (!captured && order.createdAt < giveUpBefore) {
          await this.prisma.order.updateMany({
            where: { id: order.id, status: OrderStatus.PENDING },
            data: { status: OrderStatus.EXPIRED },
          });
          expired += 1;
        }
      } catch (cause) {
        // One unreachable order must not stop the sweep reaching the others.
        errored += 1;
        activityError(this.logger, 'reconciliation.order_failed', cause, { orderNumber: orderNumberOf(order) });
      }
    }

    if (orders.length) {
      activity(
        this.logger,
        'reconciliation.completed',
        { checked: orders.length, settled, expired, errored },
        errored > 0 ? 'warn' : 'log',
      );
    }
    return { checked: orders.length, settled, expired, errored };
  }
}
