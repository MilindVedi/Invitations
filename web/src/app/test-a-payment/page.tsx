"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { paymentTestApi, type PaymentTestRow } from "@/lib/api/payment-test";
import { payForActivation } from "@/lib/razorpay";

const rupees = (paise: string) => `₹${(Number(paise) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

const CONFIRMED_BY: Record<NonNullable<PaymentTestRow["confirmedBy"]>, string> = {
  checkout: "the page, on return from Razorpay",
  webhook: "Razorpay’s webhook",
  reconciliation: "the 5-minute payment check",
};

const STATUS_TONE: Partial<Record<PaymentTestRow["status"], string>> = {
  PAID: "live",
  PENDING: "draft",
  PARTIALLY_REFUNDED: "scheduled",
  REFUNDED: "scheduled",
};

/**
 * Pays ₹1 through the same live Razorpay checkout, verification, webhook and
 * 5-minute check that real buyers go through (as JSMF's /testapayment), and
 * activates nothing. Each test shows how the payment was recorded and which
 * webhooks Razorpay delivered, so a broken webhook secret is visible at once.
 */
export default function PaymentTestPage() {
  const [data, setData] = useState<{ amountMinor: string; items: PaymentTestRow[] } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      paymentTestApi.recent().then(
        (d) => {
          setData(d);
          setError("");
        },
        (e) => setError(errorMessage(e)),
      ),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function pay() {
    setBusy(true);
    try {
      const session = await paymentTestApi.checkout();
      const outcome = await payForActivation(session, `Payment test ${session.orderNumber}`);
      if (outcome.status === "paid") toast.success(`${session.orderNumber} paid. Webhook results appear below within a minute; press Refresh.`);
      else if (outcome.status === "pending") toast.message(outcome.message);
      else if (outcome.status === "failed") toast.error(outcome.message);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      void load();
    }
  }

  const amount = data ? rupees(data.amountMinor) : "₹1";

  return (
    <>
      <AdminTitle
        title="Test a payment"
        sub={`Pays ${amount} through the live Razorpay checkout, exactly as a customer would, and activates nothing.`}
        actions={
          <button type="button" className="st-ghost" onClick={() => void load()}>
            Refresh
          </button>
        }
      />

      <section className="st-card mb-6 flex flex-col gap-4 p-6">
        <p className="text-(--st-ink)">
          Use it after any change to payments or keys. The list below shows whether the payment was recorded and whether
          Razorpay’s webhook reached WelcomeMe. To test refunds too, refund the payment in the Razorpay dashboard, then refresh.
        </p>
        <button type="button" className="st-btn self-start" disabled={busy} onClick={() => void pay()}>
          {busy ? "One moment…" : `Pay ${amount}`}
        </button>
      </section>

      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data && data.items.length === 0 ? <p className="st-mist">No test payments yet.</p> : null}
      {data && data.items.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {data.items.map((row) => (
            <li key={row.orderId} className="st-card flex flex-col gap-2 p-5 text-sm text-(--st-ink)">
              <div className="flex flex-wrap items-center gap-2">
                <span className="st-display text-lg">{row.orderNumber}</span>
                <span className="st-badge" data-tone={STATUS_TONE[row.status]}>
                  {row.status.toLowerCase().replace("_", " ")}
                </span>
                <span className="st-muted">
                  {rupees(row.amountMinor)}, started {when(row.createdAt)} by {row.by}
                </span>
              </div>
              {row.payment?.providerPaymentId ? (
                <p className="st-muted">
                  Razorpay payment <code>{row.payment.providerPaymentId}</code>
                  {row.payment.method ? ` by ${row.payment.method}` : ""}
                </p>
              ) : null}
              <p>
                <span className="st-muted">Recorded by: </span>
                {row.confirmedBy ? CONFIRMED_BY[row.confirmedBy] : row.status === "PENDING" ? "not paid yet" : "nothing"}
                {row.paidAt ? ` at ${when(row.paidAt)}` : ""}
              </p>
              <p>
                <span className="st-muted">Webhooks: </span>
                {row.webhooks.length > 0
                  ? row.webhooks
                      .map((w) => `${w.eventType} at ${when(w.receivedAt)}${w.error ? ` (failed: ${w.error})` : w.processed ? "" : " (not processed)"}`)
                      .join(", ")
                  : row.status === "PAID"
                    ? "none accepted yet. If this stays empty for a few minutes, the webhook secret in Razorpay doesn’t match: WelcomeMe rejects those, and they aren’t stored."
                    : "none yet"}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
