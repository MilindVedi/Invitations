import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { OrderStatus, PaymentStatus, Prisma, SiteStatus, type Order, type Payment } from '@prisma/client';
import { AppConfig } from '../../../config/config.module';
import { activity } from '../../../shared/logging/activity';
import { MailService } from '../../../shared/mail/application/mail.service';
import { activationReceiptEmail, formatRupees } from '../../../shared/mail/templates/site-templates';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PaymentProvider, type PaymentWebhookEvent } from '../../payments/domain/payment-provider.port';
import { SiteUrls } from '../../sites/application/site-urls';
import { SitesService } from '../../sites/application/sites.service';

export function orderNumberOf(order: Pick<Order, 'number'>): string {
  return `WM-${String(order.number).padStart(6, '0')}`;
}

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

type SettleSource = 'checkout' | 'webhook' | 'reconciliation' | 'simulation';

/**
 * The one-time activation payment.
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
 * `settle` flips the order PENDING → PAID with a conditional update, so
 * whichever path arrives first activates the site and sends the receipt, and
 * the others are no-ops. Nothing trusts a client's claim that it paid.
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
  ) {}

  /** What activation costs right now, for the dashboard's price label. */
  async currentPlan() {
    const plan = await this.prisma.plan.findFirst({
      where: { key: this.config.get('ACTIVATION_PLAN_KEY'), isActive: true },
    });
    if (!plan) throw new ServiceUnavailableException('Activation is not available right now. Please try again later.');
    return plan;
  }

  async startCheckout(user: { id: string; name: string; email: string }, siteId: string): Promise<CheckoutSession> {
    const site = await this.sites.findOwnedOrThrow(user.id, siteId);
    if (site.activatedAt) throw new ConflictException('This invitation is already activated.');
    if (site.status !== SiteStatus.PUBLISHED && !site.firstPublishedAt) {
      throw new BadRequestException('Publish your invitation first, then activate it.');
    }

    const plan = await this.currentPlan();

    const order = await this.prisma.order.create({
      data: {
        userId: user.id,
        siteId: site.id,
        planId: plan.id,
        amountMinor: plan.amountMinor,
        currency: plan.currency,
      },
    });
    const orderNumber = orderNumberOf(order);

    const providerOrder = await this.provider.createOrder({
      orderId: order.id,
      orderNumber,
      amountMinor: order.amountMinor,
      currency: order.currency,
      customerEmail: user.email,
      notes: { site_id: site.id, site_slug: site.slug },
    });

    await this.prisma.payment.create({
      data: {
        orderId: order.id,
        provider: providerOrder.provider,
        providerOrderId: providerOrder.providerOrderId,
        amountMinor: providerOrder.amountMinor,
        currency: providerOrder.currency,
      },
    });

    activity(this.logger, 'checkout.started', { orderNumber, siteId: site.id, userId: user.id });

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
   * The browser's success callback. The signature proves Razorpay produced the
   * payment id for this order; the provider is then asked what actually
   * happened, so a valid-but-failed payment is never taken as paid.
   */
  async verifyCheckout(
    userId: string,
    input: { providerOrderId: string; providerPaymentId: string; signature: string },
  ): Promise<OrderView> {
    const payment = await this.prisma.payment.findUnique({
      where: { providerOrderId: input.providerOrderId },
      include: { order: true },
    });
    if (!payment || payment.order.userId !== userId) throw new NotFoundException('Order not found');

    if (!this.provider.verifyCheckoutSignature(input)) {
      activity(this.logger, 'checkout.signature_invalid', { orderId: payment.orderId }, 'warn');
      throw new BadRequestException('We could not verify that payment. If money was taken, it will be confirmed shortly.');
    }

    const remote = await this.provider.fetchPayment(input.providerPaymentId);
    if (remote.providerOrderId && remote.providerOrderId !== input.providerOrderId) {
      throw new BadRequestException('That payment belongs to a different order.');
    }

    if (remote.status === 'CAPTURED') {
      await this.settle(payment, { providerPaymentId: remote.providerPaymentId, amountMinor: remote.amountMinor, currency: remote.currency, method: remote.method }, 'checkout');
    } else if (remote.status === 'AUTHORIZED') {
      // Auto-capture is requested per order; the webhook will finish this in moments.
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
   * Razorpay webhook. Recorded verbatim first; the unique (provider, event_id)
   * makes a redelivery a no-op.
   */
  async handleWebhook(rawBody: Buffer, headers: Record<string, string>): Promise<{ processed: boolean; reason?: string }> {
    const verification = this.provider.verifyWebhook(rawBody, headers);
    if (!verification.signatureValid) {
      activity(this.logger, 'webhook.rejected', { reason: verification.reason }, 'warn');
      return { processed: false, reason: 'invalid-signature' };
    }
    const event = verification.event;

    let recordId: string;
    try {
      const record = await this.prisma.paymentWebhookEvent.create({
        data: {
          provider: this.provider.name,
          eventId: event.eventId,
          eventType: event.eventType,
          payload: event.payload as Prisma.InputJsonValue,
        },
      });
      recordId = record.id;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        return { processed: false, reason: 'duplicate' };
      }
      throw error;
    }

    try {
      await this.applyEvent(event);
      await this.prisma.paymentWebhookEvent.update({ where: { id: recordId }, data: { processedAt: new Date() } });
      return { processed: true };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      await this.prisma.paymentWebhookEvent.update({ where: { id: recordId }, data: { error: message.slice(0, 1000) } });
      this.logger.error(`Webhook ${event.eventType} ${event.eventId} failed: ${message}`);
      // Reconciliation will settle a captured payment this failed to; answering
      // 200 stops Razorpay retrying an event we have already recorded.
      return { processed: false, reason: 'error' };
    }
  }

  private async applyEvent(event: PaymentWebhookEvent): Promise<void> {
    if (event.normalizedType === 'IGNORED' || !event.providerOrderId) return;

    const payment = await this.prisma.payment.findUnique({ where: { providerOrderId: event.providerOrderId } });
    if (!payment) {
      this.logger.warn(`Webhook for unknown provider order ${event.providerOrderId}`);
      return;
    }

    switch (event.normalizedType) {
      case 'PAYMENT_CAPTURED':
        await this.settle(
          payment,
          {
            providerPaymentId: event.providerPaymentId ?? null,
            amountMinor: event.amountMinor ?? payment.amountMinor,
            currency: event.currency ?? payment.currency,
            method: event.method,
          },
          'webhook',
        );
        return;
      case 'PAYMENT_AUTHORIZED':
        await this.prisma.payment.updateMany({
          where: { id: payment.id, status: PaymentStatus.CREATED },
          data: { status: PaymentStatus.AUTHORIZED, providerPaymentId: event.providerPaymentId, method: event.method },
        });
        return;
      case 'PAYMENT_FAILED':
        // The order stays PENDING: the buyer can simply try again.
        await this.prisma.payment.updateMany({
          where: { id: payment.id, status: { in: [PaymentStatus.CREATED, PaymentStatus.AUTHORIZED] } },
          data: {
            status: PaymentStatus.FAILED,
            errorCode: event.errorCode?.slice(0, 100),
            errorDescription: event.errorDescription?.slice(0, 500),
          },
        });
        return;
      case 'REFUND_PROCESSED':
        await this.applyRefund(payment, event.refundAmountMinor);
        return;
    }
  }

  /** A full refund revokes activation; a partial refund (a goodwill discount) does not. */
  private async applyRefund(payment: Payment, refundAmountMinor: bigint | undefined): Promise<void> {
    const order = await this.prisma.order.findUnique({ where: { id: payment.orderId } });
    if (!order || order.status !== OrderStatus.PAID) return;
    if (refundAmountMinor === undefined || refundAmountMinor < order.amountMinor) {
      this.logger.warn(`Partial refund on ${orderNumberOf(order)} — activation kept`);
      return;
    }

    await this.prisma.$transaction([
      this.prisma.order.update({ where: { id: order.id }, data: { status: OrderStatus.REFUNDED } }),
      this.prisma.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.REFUNDED } }),
      ...(order.siteId ? [this.prisma.site.update({ where: { id: order.siteId }, data: { activatedAt: null } })] : []),
    ]);
    activity(this.logger, 'order.refunded', { orderNumber: orderNumberOf(order), siteId: order.siteId }, 'warn');
  }

  /**
   * Marks a payment captured, its order paid and its site activated — once.
   * The amount is checked against what the order agreed to charge: a capture
   * for less (a tampered checkout) does not activate anything.
   */
  async settle(
    payment: Payment,
    capture: { providerPaymentId: string | null; amountMinor: bigint; currency: string; method?: string },
    source: SettleSource,
  ): Promise<boolean> {
    const order = await this.prisma.order.findUnique({ where: { id: payment.orderId } });
    if (!order) return false;

    if (capture.amountMinor !== order.amountMinor || capture.currency !== order.currency) {
      this.logger.error(
        `Capture on ${orderNumberOf(order)} was ${capture.amountMinor} ${capture.currency}, expected ${order.amountMinor} ${order.currency} — not settled`,
      );
      return false;
    }

    const now = new Date();
    const settled = await this.prisma.$transaction(async (tx) => {
      const flipped = await tx.order.updateMany({
        where: { id: order.id, status: { in: [OrderStatus.PENDING, OrderStatus.EXPIRED, OrderStatus.FAILED] } },
        data: { status: OrderStatus.PAID, paidAt: now },
      });

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.CAPTURED,
          providerPaymentId: capture.providerPaymentId ?? payment.providerPaymentId,
          method: capture.method ?? payment.method,
        },
      });

      if (flipped.count !== 1) return false;

      if (order.siteId) {
        await tx.site.updateMany({ where: { id: order.siteId, activatedAt: null }, data: { activatedAt: now } });
      }
      return true;
    });

    if (!settled) return false;

    activity(this.logger, 'payment.settled', {
      orderNumber: orderNumberOf(order),
      siteId: order.siteId,
      amountMinor: order.amountMinor.toString(),
      source,
    });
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
    await this.mail.sendBestEffort({ to: { email: order.user.email, name: order.user.name }, ...message, tag: 'activation-receipt' });
  }

  /**
   * The safety net: asks the provider about pending orders that no webhook
   * settled. Orders older than the give-up window are marked EXPIRED.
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
        errored += 1;
        this.logger.error(
          `Reconciliation of ${orderNumberOf(order)} failed: ${cause instanceof Error ? cause.message : String(cause)}`,
        );
      }
    }

    if (orders.length) {
      this.logger.log(`Reconciliation: ${orders.length} checked, ${settled} settled, ${expired} expired, ${errored} errored`);
    }
    return { checked: orders.length, settled, expired, errored };
  }
}
