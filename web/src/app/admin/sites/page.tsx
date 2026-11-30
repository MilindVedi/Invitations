"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { Filters, Pager, SearchBox, StatusBadge } from "@/components/admin/list-controls";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { insightsApi, istDate, type Page, type SiteRow } from "@/lib/api/insights";

const ROOT = process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "") ?? "welcomeme.in";

/** Every invitation with its owner, state, visits and replies. */
export default function AdminSitesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"recent" | "views">("recent");
  const [data, setData] = useState<Page<SiteRow> | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    return insightsApi.sites({ page, search, sort }).then(
      (d) => {
        setData(d);
        setError("");
      },
      (e) => setError(errorMessage(e)),
    );
  }, [page, search, sort]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <>
      <AdminTitle title="Invitations" sub="Visits are one per browser per invitation per day, all time." />
      <Filters>
        <SearchBox placeholder="Title, address or owner email" onSearch={onSearch} />
        <div className="flex gap-1 rounded-full bg-(--st-plum) p-1" role="tablist" aria-label="Order">
          {(["recent", "views"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={sort === key}
              onClick={() => (setSort(key), setPage(1))}
              className={`min-h-10 rounded-full px-4 text-sm font-semibold ${sort === key ? "bg-(--st-ivory) text-(--st-ink)" : "text-(--st-mist)"}`}
            >
              {key === "recent" ? "Newest" : "Most visited"}
            </button>
          ))}
        </div>
      </Filters>
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data && data.items.length === 0 ? <p className="st-mist">No invitations match.</p> : null}
      {data && data.items.length > 0 ? (
        <ul className="mb-4 grid gap-3 md:grid-cols-2">
          {data.items.map((s) => (
            <li key={s.siteId} className="st-card flex flex-col gap-1 p-5 text-sm text-(--st-ink)">
              <div className="flex flex-wrap items-center gap-2">
                <span className="st-display text-lg">{s.title}</span>
                <StatusBadge status={s.access ?? s.status} />
              </div>
              {s.access ? (
                <a href={`https://${s.slug}.${ROOT}`} target="_blank" rel="noopener noreferrer" className="text-(--st-marigold-ink) underline underline-offset-2">
                  {s.slug}.{ROOT}
                </a>
              ) : (
                <span className="text-(--st-ink-soft)">{s.slug}</span>
              )}
              <span>
                <Link href={`/admin/users/${s.owner.userId}`} className="font-semibold text-(--st-marigold-ink) underline underline-offset-2">
                  {s.owner.name}
                </Link>{" "}
                <span className="text-(--st-ink-soft)">{s.owner.email}</span>
              </span>
              <span>
                {s.views} visits, {s.lockedAttempts} while locked, {s.rsvps} RSVPs
              </span>
              <span className="text-(--st-ink-soft)">
                {s.template}, created {istDate(s.createdAt)}
                {s.activatedAt ? `, activated ${istDate(s.activatedAt)}` : s.firstPublishedAt ? `, published ${istDate(s.firstPublishedAt)}` : ""}
                {s.eventDate ? `, event ${istDate(s.eventDate)}` : ""}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {data ? <Pager page={data.page} pageSize={data.pageSize} total={data.total} onPage={setPage} /> : null}
    </>
  );
}
