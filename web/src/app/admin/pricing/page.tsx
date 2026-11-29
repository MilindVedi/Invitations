"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { adminPricingApi } from "@/lib/api/legal";
import type { AdminPricing } from "@/lib/legal";
import { TextInput } from "@/studio/fields";

/** "199" or "199.50" rupees → "19900" / "19950" paise, as a string; null if it isn't a price. */
function toPaise(rupees: string): string | null {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(rupees.trim());
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return String(paise);
}

const rupeeText = (paise: string) => `₹${(Number(paise) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * The one-time activation price. Read by the home page, the editor and every
 * new checkout; orders already created keep the price they were made with.
 */
export default function AdminPricingPage() {
  const [pricing, setPricing] = useState<AdminPricing | null>(null);
  const [error, setError] = useState("");
  const [rupees, setRupees] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    return adminPricingApi.get().then(
      (p) => {
        setError("");
        setPricing(p);
        setRupees(String(Number(p.amountMinor) / 100));
      },
      (e) => setError(errorMessage(e)),
    );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!pricing) return;
    const paise = toPaise(rupees);
    if (!paise) return setFormError("Enter an amount in rupees, like 199 or 199.50.");
    if (Number(paise) < 100) return setFormError("The price must be at least ₹1.");
    if (paise === pricing.amountMinor) return setFormError("That is already the price.");
    setFormError("");
    if (!confirm(`Change the price from ${pricing.display} to ${rupeeText(paise)}? New checkouts use it straight away; orders already started keep their price.`)) return;
    setBusy(true);
    try {
      const next = await adminPricingApi.set(paise);
      setPricing(next);
      setRupees(String(Number(next.amountMinor) / 100));
      toast.success(`The price is now ${next.display}`);
    } catch (e) {
      setFormError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminTitle title="Pricing" sub="What customers pay, once, to keep an invitation live." />
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!pricing && !error ? <p className="st-mist">Loading…</p> : null}
      {pricing ? (
        <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
          <div className="st-card flex flex-col gap-2 p-6">
            <p className="st-muted text-sm">{pricing.name}</p>
            <p className="st-display text-5xl text-(--st-ink)">{pricing.display}</p>
            <p className="st-muted">
              one time · {pricing.currency} · plan <code className="text-sm">{pricing.key}</code>
            </p>
            {pricing.description ? <p className="st-muted mt-2 text-sm">{pricing.description}</p> : null}
          </div>
          <form className="st-card flex flex-col gap-4 p-6" onSubmit={(e) => void save(e)}>
            <TextInput
              label="New price, in rupees"
              value={rupees}
              onChange={(v) => setRupees(v.replace(/[^\d.]/g, ""))}
              inputMode="decimal"
              hint={(() => {
                const paise = toPaise(rupees);
                return paise ? `Sent as ${paise} paise. Customers see ${rupeeText(paise)}.` : "Whole rupees, or with paise (199.50).";
              })()}
            />
            {formError ? <p className="st-error">{formError}</p> : null}
            <button type="submit" className="st-btn self-start" disabled={busy}>
              {busy ? "Saving…" : "Change price"}
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
