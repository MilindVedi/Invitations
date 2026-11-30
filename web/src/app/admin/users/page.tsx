"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { Filters, Pager, SearchBox } from "@/components/admin/list-controls";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { inr, insightsApi, istDate, istDateTime, type Page, type UserRow } from "@/lib/api/insights";

/** Accounts, newest first. Open one for its invitations, payments and a timeline of what the person did. */
export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [data, setData] = useState<Page<UserRow> | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    return insightsApi.users({ page, search }).then(
      (d) => {
        setData(d);
        setError("");
      },
      (e) => setError(errorMessage(e)),
    );
  }, [page, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <>
      <AdminTitle title="Users" sub="Everyone with an account, newest first." />
      <Filters>
        <SearchBox placeholder="Name or email" onSearch={onSearch} />
      </Filters>
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data && data.items.length === 0 ? <p className="st-mist">No one matches.</p> : null}
      {data && data.items.length > 0 ? (
        <ul className="mb-4 grid gap-3 md:grid-cols-2">
          {data.items.map((u) => (
            <li key={u.userId}>
              <Link
                href={`/admin/users/${u.userId}`}
                className="st-card flex h-full flex-col gap-1 p-5 text-sm text-(--st-ink) transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--st-lamp) motion-reduce:transition-none"
              >
                <span className="st-display text-lg">{u.name}</span>
                <span className="text-(--st-ink-soft)">{u.email}</span>
                <span>
                  {u.sites} {u.sites === 1 ? "invitation" : "invitations"}
                  {u.paidOrders ? `, paid ${inr(u.paidMinor)}` : ", nothing paid"}
                  {u.status !== "ACTIVE" ? `, ${u.status.toLowerCase()}` : ""}
                </span>
                <span className="text-(--st-ink-soft)">
                  Joined {istDate(u.createdAt)} by {u.signUp}
                  {u.lastLoginAt ? `, last signed in ${istDateTime(u.lastLoginAt)}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {data ? <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} /> : null}
    </>
  );
}
