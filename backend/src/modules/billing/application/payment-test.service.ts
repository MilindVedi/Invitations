import { Injectable } from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service';
import { PAYMENT_TEST_AMOUNT_MINOR, PAYMENT_TEST_PLAN_KEY } from '../domain/plans';
import { orderNumberOf } from './activation.service';

export interface PaymentTestRow {
  orderId: string;
  orderNumber: string;
  createdAt: Date;
  paidAt: Date | null;
  status: OrderStatus;
  amountMinor: string;
  /** Who started it (always an admin). */
  by: string;
  payment: { status: PaymentStatus; providerOrderId: string; providerPaymentId: string | null; method: string | null } | null;
  /** Which path recorded the money first: the page's verify call, Razorpay's webhook or the 5-minute check. */
  confirmedBy: 'checkout' | 'webhook' | 'reconciliation' | null;
  /** Webhooks Razorpay delivered for this order that passed the signature check (rejected ones are never stored). */
  webhooks: { eventType: string; receivedAt: Date; processed: boolean; error: string | null }[];
}

/**
 * What the /test-a-payment page shows: the ₹1 test orders and, for each, how
 * the payment was confirmed and which webhooks arrived — so a broken webhook
 * secret or a missed capture is visible at a glance. Test orders are ordinary
 * orders on the PAYMENT_TEST plan with no site; nothing here writes.
 */
@Injectable()
export class PaymentTestService {
  constructor(private readonly prisma: PrismaService) {}

  readonly amountMinor = PAYMENT_TEST_AMOUNT_MINOR;

  async recent(limit = 15): Promise<PaymentTestRow[]> {
    const orders = await this.prisma.order.findMany({
      where: { plan: { key: PAYMENT_TEST_PLAN_KEY } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (orders.length === 0) return [];

    const paid = await this.prisma.auditLog.findMany({
      where: { action: 'order.paid', entityType: 'order', entityId: { in: orders.map((o) => o.id) } },
      select: { entityId: true, data: true },
    });
    const via = new Map(paid.map((row) => [row.entityId, (row.data as { via?: string } | null)?.via ?? null]));

    return Promise.all(
      orders.map(async (order) => {
        const payment = order.payments[0] ?? null;
        const webhooks = payment
          ? await this.prisma.paymentWebhookEvent.findMany({
              // Razorpay payment and refund events both carry the order id here.
              where: { payload: { path: ['payload', 'payment', 'entity', 'order_id'], equals: payment.providerOrderId } },
              orderBy: { receivedAt: 'asc' },
              select: { eventType: true, receivedAt: true, processedAt: true, error: true },
            })
          : [];
        const confirmed = via.get(order.id);
        return {
          orderId: order.id,
          orderNumber: orderNumberOf(order),
          createdAt: order.createdAt,
          paidAt: order.paidAt,
          status: order.status,
          amountMinor: order.amountMinor.toString(),
          by: order.buyerEmail,
          payment: payment && {
            status: payment.status,
            providerOrderId: payment.providerOrderId,
            providerPaymentId: payment.providerPaymentId,
            method: payment.method,
          },
          confirmedBy: confirmed === 'checkout' || confirmed === 'webhook' || confirmed === 'reconciliation' ? confirmed : null,
          webhooks: webhooks.map((w) => ({ eventType: w.eventType, receivedAt: w.receivedAt, processed: Boolean(w.processedAt), error: w.error })),
        };
      }),
    );
  }
}
