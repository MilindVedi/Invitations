"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { BarChart } from "@/components/admin/bar-chart";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { inr, insightsApi, istDate, type InsightsOverview, type RangeKey } from "@/lib/api/insights";
import { adminLegalApi, adminPricingApi } from "@/lib/api/legal";
import type { AdminLegalOverview, AdminPricing } from "@/lib/legal";

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "365d", label: "1 year" },
  { key: "all", label: "All time" },
];

const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");

/** A headline number with what it counts underneath. */
function Stat({ value, label, note }: { value: string | number; label: string; note?: string }) {
  return (
    <div className="st-card flex flex-col gap-1 p-4 sm:p-5">
      <span className="st-display text-[1.6rem] sm:text-[1.9rem] leading-none text-(--st-ink) tabular-nums">{value}</span>
      <span className="text-sm font-semibold text-(--st-ink)">{label}</span>
      {note ? <span className="text-sm text-(--st-ink-soft)">{note}</span> : null}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="st-display text-xl">{title}</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
    </section>
  );
}

/** The admin front page: how WelcomeMe is doing over a chosen period, then the settings areas. */
export default function AdminHome() {
  const [range, setRange] = useState<RangeKey>("30d");
  const [data, setData] = useState<InsightsOverview | null>(null);
  const [error, setError] = useState("");
  const [legal, setLegal] = useState<AdminLegalOverview | null>(null);
  const [pricing, setPricing] = useState<AdminPricing | null>(null);

  const load = useCallback((r: RangeKey) => {
    return insightsApi.overview(r).then(
      (d) => {
        setData(d);
        setError("");
      },
      (e) => setError(errorMessage(e)),
    );
  }, []);

  useEffect(() => {
    void load(range);
  }, [load, range]);

  useEffect(() => {
    adminLegalApi.overview().then(setLegal, () => undefined);
    adminPricingApi.get().then(setPricing, () => undefined);
  }, []);

  const s = data?.series;
  const emailsSent = data?.emails.SENT ?? 0;
  const emailsFailed = (data?.emails.FAILED ?? 0) + (data?.emails.QUOTA_EXCEEDED ?? 0);

  return (
    <>
      <AdminTitle
        title="Overview"
        sub={data ? `Since ${istDate(data.start)}, India time.` : "How WelcomeMe is doing."}
        actions={
          <div className="flex flex-wrap gap-1 rounded-full bg-(--st-plum) p-1" role="tablist" aria-label="Period">
            {RANGES.map((r) => (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={range === r.key}
                onClick={() => setRange(r.key)}
                className={`min-h-10 rounded-full px-4 text-sm font-semibold transition-colors duration-150 ${
                  range === r.key ? "bg-(--st-ivory) text-(--st-ink)" : "text-(--st-mist) hover:text-(--st-ivory)"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {error ? <LoadError message={error} onRetry={() => void load(range)} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}

      {data && s ? (
        <div className="flex flex-col gap-8">
          {data.needsReview > 0 ? (
            <Link href="/admin/payments" className="st-panel border-(--st-danger) px-5 py-4" role="alert">
              <span className="font-semibold">
                {data.needsReview} {data.needsReview === 1 ? "order needs" : "orders need"} a look
              </span>{" "}
              <span className="st-mist">(money arrived for the wrong amount, twice, or for a deleted invitation). Open payments →</span>
            </Link>
          ) : null}

          <Group title="Money">
            <Stat value={inr(data.revenue.netMinor)} label="Revenue" note={`${data.revenue.paidOrders} paid, ${inr(data.revenue.refundedMinor)} refunded`} />
            <Stat value={percent(data.checkout.paid, data.checkout.started)} label="Checkouts paid" note={`${data.checkout.paid} of ${data.checkout.started} started`} />
            <Stat value={data.sites.activatedInRange} label="Invitations activated" note={`${data.sites.activated} activated in all`} />
            <Stat value={data.paymentTests.paid} label="₹1 payment tests" note="Not counted in revenue" />
          </Group>

          <Group title="Invitations">
            <Stat value={data.sites.createdInRange} label="Created" note={`${data.sites.total} in all, ${data.sites.draft} still drafts`} />
            <Stat value={data.sites.publishedInRange} label="Published for the first time" />
            <Stat value={data.sites.inTrial} label="In free preview now" />
            <Stat value={data.sites.locked} label="Locked now" note="Published, preview over, not paid" />
          </Group>

          <Group title="Guests">
            <Stat value={data.visits.views.toLocaleString("en-IN")} label="Invitation visits" note="One per browser per invitation per day" />
            <Stat value={data.visits.lockedAttempts.toLocaleString("en-IN")} label="Visits to locked invitations" />
            <Stat value={data.rsvps.replies} label="RSVP replies" note={`${data.rsvps.attendingGuests} guests coming`} />
            <Stat value={emailsSent} label="Emails sent" note={emailsFailed ? `${emailsFailed} failed` : "None failed"} />
          </Group>

          <Group title="People">
            <Stat value={data.users.new} label="Signed up" note={`${data.users.total} accounts in all`} />
            <Stat value={data.users.signedIn} label="Signed in" note="At least once in the period" />
          </Group>

          <section className="flex flex-col gap-3">
            <h2 className="st-display text-xl">Over time</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              <BarChart title="Invitation visits" labels={s.labels} values={s.views} />
              <BarChart title="Payments received (before refunds)" labels={s.labels} values={s.revenueMinor} format={(v) => inr(v)} />
              <BarChart title="Sign-ups" labels={s.labels} values={s.signups} />
              <BarChart title="Invitations published" labels={s.labels} values={s.sitesPublished} />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="st-display text-xl">Look closer</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <AreaLink href="/admin/payments" title="Payments" line="Every order, refunds and anything needing review" />
              <AreaLink href="/admin/users" title="Users" line="Accounts, and a timeline of what each person did" />
              <AreaLink href="/admin/sites" title="Invitations" line="Every invitation with its visits and replies" />
              <AreaLink
                href="/admin/legal"
                title="Legal documents"
                line={legal ? `${legal.documents.filter((d) => d.current).length} of ${legal.documents.length} published` : "Terms, privacy, refunds, contact"}
              />
              <AreaLink href="/admin/pricing" title="Pricing" line={pricing ? `${pricing.display}, one time` : "The activation price"} />
              <AreaLink href="/test-a-payment" title="Payment test" line="Pay ₹1 through the live checkout" />
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

function AreaLink({ href, title, line }: { href: string; title: string; line: string }) {
  return (
    <Link
      href={href}
      className="st-card flex flex-col gap-1 p-5 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--st-lamp) motion-reduce:transition-none"
    >
      <span className="st-display text-xl text-(--st-ink)">{title}</span>
      <span className="text-sm text-(--st-ink-soft)">{line}</span>
    </Link>
  );
}
