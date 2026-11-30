"use client";

import { useEffect, useState, type ReactNode } from "react";

/** A search box that reports what was typed after a short pause, so the list isn't re-fetched on every key. */
export function SearchBox({ placeholder, onSearch }: { placeholder: string; onSearch: (value: string) => void }) {
  const [value, setValue] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => onSearch(value.trim()), 300);
    return () => clearTimeout(timer);
  }, [value, onSearch]);
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="min-h-11 w-full max-w-sm rounded-full border border-(--st-line) bg-(--st-plum) px-4 text-(--st-ivory) placeholder:text-(--st-mist) focus-visible:outline-2 focus-visible:outline-(--st-lamp)"
    />
  );
}

/** "21–40 of 132", with previous / next. */
export function Pager({ page, pageSize, total, onPage }: { page: number; pageSize: number; total: number; onPage: (page: number) => void }) {
  if (total <= pageSize) return total ? <p className="st-mist text-sm">{total} in all</p> : null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="flex items-center gap-3 text-sm">
      <button type="button" className="st-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="st-mist tabular-nums">
        {from}–{to} of {total}
      </span>
      <button type="button" className="st-ghost" disabled={to >= total} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </div>
  );
}

/** The row of filters above a list. */
export function Filters({ children }: { children: ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-center gap-3">{children}</div>;
}

const TONES: Record<string, string> = {
  PAID: "live",
  ACTIVE: "live",
  PUBLISHED: "live",
  PENDING: "draft",
  TRIAL: "draft",
  DRAFT: "draft",
  PARTIALLY_REFUNDED: "scheduled",
  REFUNDED: "scheduled",
};

/** A status as a small badge: "partially refunded", "trial"… */
export function StatusBadge({ status }: { status: string }) {
  return (
    <span className="st-badge" data-tone={TONES[status]}>
      {status.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}
