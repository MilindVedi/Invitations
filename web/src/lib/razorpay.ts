"use client";

import { sitesApi } from "@/lib/api/sites";
import type { CheckoutSession, OrderView } from "@/lib/api/types";

/**
 * Takes the one-time activation payment for an order the server already
 * created and priced — the amount never comes from here. Razorpay's webhook is
 * what actually activates the site; `verify` only lets the page show success
 * straight away. With the stub driver (local dev) there is no Razorpay window:
 * the order is paid through the API's simulate endpoint instead.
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
  | { status: "pending"; message: string }
  | { status: "dismissed" }
  | { status: "failed"; message: string };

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

export async function payForActivation(session: CheckoutSession, description: string): Promise<CheckoutOutcome> {
  if (session.driver === "stub") {
    const order = await sitesApi.simulatePayment(session.orderId);
    return order.status === "PAID" ? { status: "paid", order } : { status: "failed", message: "Simulated payment did not settle." };
  }

  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) return { status: "failed", message: "The payment window could not be opened." };

  return new Promise<CheckoutOutcome>((resolve) => {
    const checkout = new Razorpay({
      key: session.keyId,
      order_id: session.providerOrderId,
      amount: session.amountMinor,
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
          resolve(
            order.status === "PAID"
              ? { status: "paid", order }
              : { status: "pending", message: "Payment received — activating your invitation. This takes a few seconds." },
          );
        } catch {
          resolve({ status: "pending", message: "Payment received — we are confirming it. Refresh in a minute." });
        }
      },
      modal: { ondismiss: () => resolve({ status: "dismissed" }) },
    });
    checkout.on("payment.failed", (payload) =>
      resolve({ status: "failed", message: payload.error?.description ?? "The payment did not go through." }),
    );
    checkout.open();
  });
}
