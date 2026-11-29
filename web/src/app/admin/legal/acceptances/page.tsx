"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { adminLegalApi } from "@/lib/api/legal";
import { LEGAL_LABEL, LEGAL_TYPES, legalDateTime, type AdminAcceptancePage, type AdminLegalVersionRow, type LegalType } from "@/lib/legal";
import { BackIcon } from "@/studio/fields";

const PAGE_SIZE = 50;
const CONTEXT_LABEL: Record<string, string> = { SIGNUP: "Sign-up", RE_ACCEPT: "Re-accept", CHECKOUT: "Checkout" };

/** Every recorded acceptance — who agreed to which version, when, and from where. */
export default function AdminAcceptancesPage() {
  const [type, setType] = useState<LegalType | "">("");
  const [versionId, setVersionId] = useState("");
  const [versions, setVersions] = useState<AdminLegalVersionRow[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [nonce, setNonce] = useState(0);
  /** The last answer and the filter it answers; `loading` is "the filter has moved on since". */
  const [result, setResult] = useState<{ key: string; data?: AdminAcceptancePage; error?: string } | null>(null);

  // The version filter lists the chosen document's published versions.
  useEffect(() => {
    if (!type) return;
    let stale = false;
    adminLegalApi.history(type).then(
      (rows) => !stale && setVersions(rows.filter((r) => r.status === "PUBLISHED")),
      () => !stale && setVersions([]),
    );
    return () => {
      stale = true;
    };
  }, [type]);

  const key = JSON.stringify([type, versionId, search, page, nonce]);

  useEffect(() => {
    let stale = false;
    adminLegalApi
      .acceptances({ type: type || undefined, versionId: versionId || undefined, search: search || undefined, page, pageSize: PAGE_SIZE })
      .then(
        (data) => !stale && setResult({ key, data }),
        (e) => !stale && setResult((prev) => ({ key, data: prev?.data, error: errorMessage(e) })),
      );
    return () => {
      stale = true;
    };
  }, [key, type, versionId, search, page]);

  const loading = result?.key !== key;
  const data = result?.data ?? null;
  const error = !loading ? (result?.error ?? "") : "";

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <AdminTitle
        back={
          <Link href="/admin/legal" className="st-quiet st-quiet-night -ml-1 mb-1 text-sm">
            <BackIcon /> Legal documents
          </Link>
        }
        title="Acceptances"
        sub={data ? `${data.total.toLocaleString("en-IN")} record${data.total === 1 ? "" : "s"}` : undefined}
      />

      <form
        className="st-card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}
      >
        <div>
          <label className="st-label" htmlFor="f-type">
            Document
          </label>
          <select
            id="f-type"
            className="st-input"
            value={type}
            onChange={(e) => {
              setType(e.target.value as LegalType | "");
              setVersionId("");
              setVersions([]);
              setPage(1);
            }}
          >
            <option value="">All documents</option>
            {LEGAL_TYPES.filter((t) => t !== "CONTACT").map((t) => (
              <option key={t} value={t}>
                {LEGAL_LABEL[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="st-label" htmlFor="f-version">
            Version
          </label>
          <select
            id="f-version"
            className="st-input"
            value={versionId}
            disabled={!type}
            onChange={(e) => {
              setVersionId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{type ? "All versions" : "Pick a document first"}</option>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                v{v.version}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="st-label" htmlFor="f-search">
            User
          </label>
          <input id="f-search" className="st-input" type="search" placeholder="Name or email" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <button type="submit" className="st-btn">
          Search
        </button>
      </form>

      {error ? <LoadError message={error} onRetry={() => setNonce((n) => n + 1)} /> : null}

      <div className="st-card overflow-x-auto p-2 sm:p-4" aria-busy={loading}>
        {!data ? (
          <p className="st-muted p-6 text-center">{loading ? "Loading…" : "No records."}</p>
        ) : data.items.length === 0 ? (
          <p className="st-muted p-6 text-center">No acceptances match.</p>
        ) : (
          <table className="st-table min-w-[56rem]">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">User</th>
                <th scope="col">Document</th>
                <th scope="col">How</th>
                <th scope="col">Order</th>
                <th scope="col">IP address</th>
                <th scope="col">Browser</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.id}>
                  <td className="text-xs whitespace-nowrap">{legalDateTime(item.acceptedAt)}</td>
                  <td>
                    <p className="font-semibold">{item.user.name || "—"}</p>
                    <p className="st-muted text-xs break-all">{item.user.email}</p>
                  </td>
                  <td className="whitespace-nowrap">
                    {LEGAL_LABEL[item.version.type] ?? item.version.type} <span className="st-muted">v{item.version.version}</span>
                  </td>
                  <td className="text-xs">
                    {CONTEXT_LABEL[item.context] ?? item.context}
                    {item.kind ? <p className="st-muted">{item.kind.toLowerCase().replace(/_/g, " ")}</p> : null}
                  </td>
                  <td className="font-mono text-xs" title={item.orderId ?? undefined}>
                    {item.orderId ? item.orderId.slice(0, 8) : "—"}
                  </td>
                  <td className="font-mono text-xs">{item.ipAddress ?? "—"}</td>
                  <td className="st-muted max-w-64 truncate text-xs" title={item.userAgent ?? undefined}>
                    {item.userAgent ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && pages > 1 ? (
        <nav className="mt-4 flex items-center justify-between gap-3" aria-label="Pages">
          <button type="button" className="st-ghost" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <p className="st-mist text-sm">
            Page {page} of {pages}
          </p>
          <button type="button" className="st-ghost" disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </nav>
      ) : null}
    </>
  );
}
