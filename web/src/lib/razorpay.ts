"use client";

import { sitesApi } from "@/lib/api/sites";
import type { CheckoutSession, OrderView } from "@/lib/api/types";

/**
 * Takes the one-time activation payment for an order the server already
 * created and priced — the amount never comes from here. Razorpay's webhook is
 * what actually activates the site; `verify` only lets the page show success
 * straight away. With the stub driver (local dev) there is no Razorpay window:
 * the order is paid through the API's simulate endpoint instead.
 *
 * Modelled on JSMF main-web's lib/razorpay-checkout.ts.
 */

const CHECKOUT_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (payload: { error?: { description?: string } }) => void) => void;
    };
  }
}

export type CheckoutOutcome =
  | { status: "paid"; order: OrderView }
  /** Razorpay took the money but we have not confirmed it yet; the webhook will. */
  | { status: "pending"; message: string }
  | { status: "dismissed" }
  | { status: "failed"; message: string };

const PENDING_MESSAGE = "Payment received — we are confirming it. Your invitation will be activated within a minute.";

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = CHECKOUT_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load the payment window. Check your connection."));
    document.body.appendChild(script);
  });
}

/**
 * Asks for the order a few times when `verify` could not yet say PAID — the
 * payment was only authorized, or the call itself failed. Auto-capture and the
 * webhook usually finish within seconds.
 */
async function waitForPaid(orderId: string): Promise<CheckoutOutcome> {
  for (let attempt = 0; attempt < 10; attempt++) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const order = await sitesApi.order(orderId);
      if (order.status === "PAID") return { status: "paid", order };
    } catch {
      // Keep asking; the payment itself is not in doubt.
    }
  }
  return { status: "pending", message: PENDING_MESSAGE };
}

export async function payForActivation(session: CheckoutSession, description: string): Promise<CheckoutOutcome> {
  if (session.driver === "stub") {
    const order = await sitesApi.simulatePayment(session.orderId);
    return order.status === "PAID" ? { status: "paid", order } : { status: "failed", message: "Simulated payment did not settle." };
  }

  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) return { status: "failed", message: "The payment window could not be opened." };

  return new Promise<CheckoutOutcome>((resolve) => {
    // A failed attempt does not end the checkout: Razorpay keeps its window
    // open and lets the buyer retry with another card or UPI against the same
    // order. Resolving "failed" here would tell them the payment failed while
    // they go on to pay successfully underneath it. Remembered instead, and
    // reported only if they then close the window without paying.
    let lastFailure: string | null = null;

    const checkout = new Razorpay({
      key: session.keyId,
      order_id: session.providerOrderId,
      amount: Number(session.amountMinor),
      currency: session.currency,
      name: "WelcomeMe",
      description,
      prefill: session.prefill,
      theme: { color: "#be185d" },
      handler: async (response: RazorpayResponse) => {
        try {
          const order = await sitesApi.verify({
            providerOrderId: response.razorpay_order_id,
            providerPaymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });
          resolve(order.status === "PAID" ? { status: "paid", order } : await waitForPaid(session.orderId));
        } catch {
          resolve(await waitForPaid(session.orderId));
        }
      },
      modal: {
        ondismiss: () =>
          resolve(
            lastFailure
              ? { status: "failed", message: `${lastFailure} You can try again. If your bank shows a debit, it is reversed automatically.` }
              : { status: "dismissed" },
          ),
      },
    });
    checkout.on("payment.failed", (payload) => {
      lastFailure = payload.error?.description ?? "The payment did not go through.";
    });
    checkout.open();
  });
}
