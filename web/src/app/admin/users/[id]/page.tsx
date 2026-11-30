"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { StatusBadge } from "@/components/admin/list-controls";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { inr, insightsApi, istDate, istDateTime, type UserDetail } from "@/lib/api/insights";

/** One person: their account, invitations, payments, consents, and everything they did, newest first. */
export default function AdminUserPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<UserDetail | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    return insightsApi.user(id).then(
      (d) => {
        setData(d);
        setError("");
      },
      (e) => setError(errorMessage(e)),
    );
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const u = data?.user;

  return (
    <>
      <AdminTitle
        title={u ? u.name : "User"}
        sub={u ? `${u.email}, joined ${istDate(u.createdAt)} by ${u.signUp}${u.lastLoginAt ? `, last signed in ${istDateTime(u.lastLoginAt)}` : ""}` : undefined}
        back={
          <Link href="/admin/users" className="st-quiet st-quiet-night mb-2 inline-block text-sm">
            ← All users
          </Link>
        }
      />
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}

      {data ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <h2 className="st-display text-xl">Invitations</h2>
              {data.sites.length === 0 ? <p className="st-mist">None yet.</p> : null}
              {data.sites.map((s) => (
                <div key={s.siteId} className="st-card flex flex-col gap-1 p-5 text-sm text-(--st-ink)">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="st-display text-lg">{s.title}</span>
                    <StatusBadge status={s.access ?? s.status} />
                  </div>
                  <span className="text-(--st-ink-soft)">
                    {s.slug}, {s.template}, created {istDate(s.createdAt)}
                  </span>
                  <span>
                    {s.views} visits, {s.lockedAttempts} while locked, {s.rsvps} RSVPs, {s.photos} photos
                  </span>
                </div>
              ))}
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="st-display text-xl">Payments</h2>
              {data.orders.length === 0 ? <p className="st-mist">None.</p> : null}
              {data.orders.map((o) => (
                <div key={o.orderId} className="st-card flex flex-wrap items-center gap-2 p-4 text-sm text-(--st-ink)">
                  <span className="font-semibold">{o.orderNumber}</span>
                  <StatusBadge status={o.status} />
                  {o.isTest ? <span className="st-badge">payment test</span> : null}
                  <span className="tabular-nums">{inr(o.amountMinor)}</span>
                  <span className="text-(--st-ink-soft)">
                    {o.site ? `for ${o.site}, ` : ""}
                    {o.paidAt ? `paid ${istDateTime(o.paidAt)}` : `started ${istDateTime(o.createdAt)}`}
                    {o.method ? ` by ${o.method}` : ""}
                  </span>
                </div>
              ))}
            </section>

            <section className="flex flex-col gap-3">
              <h2 className="st-display text-xl">Legal acceptances</h2>
              {data.acceptances.length === 0 ? <p className="st-mist">None recorded.</p> : null}
              {data.acceptances.length > 0 ? (
                <ul className="st-card flex flex-col gap-1 p-5 text-sm text-(--st-ink)">
                  {data.acceptances.map((a, i) => (
                    <li key={i}>
                      {a.kind === "ACCEPTED" ? "Accepted" : "Acknowledged"} {a.type.toLowerCase()} v{a.version}{" "}
                      <span className="text-(--st-ink-soft)">
                        ({a.context.toLowerCase().replace("_", "-")}, {istDateTime(a.acceptedAt)})
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="st-display text-xl">What they did</h2>
            <ol className="st-card flex flex-col p-5 text-sm text-(--st-ink)">
              {data.timeline.map((t, i) => (
                <li key={i} className="grid grid-cols-[8.5rem_1fr] gap-3 border-b border-[#eadccb] py-2 last:border-0">
                  <span className="text-(--st-ink-soft) tabular-nums">{istDateTime(t.at)}</span>
                  <span>
                    {t.what}
                    {t.detail ? <span className="text-(--st-ink-soft)"> ({t.detail})</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : null}
    </>
  );
}
