"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { Filters, Pager, SearchBox, StatusBadge } from "@/components/admin/list-controls";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { inr, insightsApi, istDateTime, type OrderStatus, type Page, type PaymentRow } from "@/lib/api/insights";

const STATUSES: (OrderStatus | "")[] = ["", "PAID", "PENDING", "REFUNDED", "PARTIALLY_REFUNDED", "FAILED", "EXPIRED"];

/** Every order, newest first: who paid what, for which invitation, how, and anything needing a person. */
export default function AdminPaymentsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [tests, setTests] = useState(false);
  const [data, setData] = useState<Page<PaymentRow> | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    return insightsApi.payments({ page, search, tests, status: status || undefined }).then(
      (d) => {
        setData(d);
        setError("");
      },
      (e) => setError(errorMessage(e)),
    );
  }, [page, search, tests, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <>
      <AdminTitle title="Payments" sub="Every checkout, newest first. Amounts are what the buyer was charged." />
      <Filters>
        <SearchBox placeholder="Buyer, email, address or WM-number" onSearch={onSearch} />
        <select
          value={status}
          onChange={(e) => (setStatus(e.target.value as OrderStatus | ""), setPage(1))}
          aria-label="Status"
          className="min-h-11 rounded-full border border-(--st-line) bg-(--st-plum) px-4 text-(--st-ivory)"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s ? s.toLowerCase().replaceAll("_", " ") : "Any status"}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={tests} onChange={(e) => (setTests(e.target.checked), setPage(1))} className="h-5 w-5 accent-(--st-lamp)" />
          Include ₹1 payment tests
        </label>
      </Filters>

      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data && data.items.length === 0 ? <p className="st-mist">No payments match.</p> : null}
      {data && data.items.length > 0 ? (
        <ul className="mb-4 flex flex-col gap-3">
          {data.items.map((o) => (
            <li key={o.orderId} className="st-card flex flex-col gap-1.5 p-5 text-sm text-(--st-ink)">
              <div className="flex flex-wrap items-center gap-2">
                <span className="st-display text-lg">{o.orderNumber}</span>
                <StatusBadge status={o.status} />
                {o.isTest ? <span className="st-badge">payment test</span> : null}
                <span className="font-semibold tabular-nums">{inr(o.amountMinor)}</span>
                {o.refundedMinor !== "0" ? <span className="text-(--st-ink-soft)">({inr(o.refundedMinor)} refunded)</span> : null}
              </div>
              <p>
                <Link href={`/admin/users/${o.buyer.userId}`} className="font-semibold text-(--st-marigold-ink) underline underline-offset-2">
                  {o.buyer.name}
                </Link>{" "}
                <span className="text-(--st-ink-soft)">{o.buyer.email}</span>
                {o.site ? (
                  <>
                    {" "}for <span className="font-semibold">{o.site.title}</span> <span className="text-(--st-ink-soft)">({o.site.slug})</span>
                  </>
                ) : null}
              </p>
              <p className="text-(--st-ink-soft)">
                Started {istDateTime(o.createdAt)}
                {o.paidAt ? `, paid ${istDateTime(o.paidAt)}` : ""}
                {o.method ? ` by ${o.method}` : ""}
                {o.providerPaymentId ? `, Razorpay ${o.providerPaymentId}` : ""}
              </p>
              {o.needsReview ? (
                <p className="font-semibold text-(--st-danger)" role="alert">
                  Needs a look: {o.reviewReason ?? "see the audit log"}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {data ? <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} /> : null}
    </>
  );
}
