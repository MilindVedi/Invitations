import { api } from "./client";
import type { CheckoutSession } from "./types";

export interface PaymentTestRow {
  orderId: string;
  orderNumber: string;
  createdAt: string;
  paidAt: string | null;
  status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "PARTIALLY_REFUNDED" | "REFUNDED";
  amountMinor: string;
  by: string;
  payment: { status: string; providerOrderId: string; providerPaymentId: string | null; method: string | null } | null;
  confirmedBy: "checkout" | "webhook" | "reconciliation" | null;
  webhooks: { eventType: string; receivedAt: string; processed: boolean; error: string | null }[];
}

/** The admin's ₹1 payment test (/test-a-payment). */
export const paymentTestApi = {
  recent: () => api.get<{ amountMinor: string; items: PaymentTestRow[] }>("/admin/payment-test"),
  checkout: () => api.post<CheckoutSession>("/admin/payment-test/checkout"),
};
