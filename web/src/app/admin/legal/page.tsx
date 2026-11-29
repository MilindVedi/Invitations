"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle, LoadError } from "@/components/admin/ui";
import { adminLegalApi } from "@/lib/api/legal";
import { LEGAL_LABEL, LEGAL_PAGE_PATH, legalDate, legalDateTime, legalSlug, type AdminLegalOverview } from "@/lib/legal";

/** Every legal document at a glance: what is live, what is waiting, and how many users have accepted it. */
export default function AdminLegalPage() {
  const [data, setData] = useState<AdminLegalOverview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      adminLegalApi.overview().then(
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

  return (
    <>
      <AdminTitle
        title="Legal documents"
        sub={
          data
            ? data.enforced
              ? "Re-acceptance is enforced: after a major change, users must accept again before continuing."
              : "Re-acceptance is not enforced: acceptances are recorded, but nobody is stopped."
            : undefined
        }
        actions={
          <Link href="/admin/legal/acceptances" className="st-ghost">
            Acceptance records
          </Link>
        }
      />
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.documents.map((doc) => {
            const coverage = data.coverage.find((c) => c.type === doc.type);
            const percent = coverage && coverage.totalUsers ? Math.round((coverage.accepted / coverage.totalUsers) * 100) : null;
            return (
              <li key={doc.type} className="st-card flex flex-col gap-4 p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="st-display text-[1.45rem] text-(--st-ink)">{LEGAL_LABEL[doc.type]}</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {doc.current ? (
                      <span className="st-badge" data-tone="live">
                        Live v{doc.current.version}
                      </span>
                    ) : (
                      <span className="st-badge">Not published</span>
                    )}
                    {doc.draft ? (
                      <span className="st-badge" data-tone="draft">
                        Draft
                      </span>
                    ) : null}
                    {doc.scheduled.map((s) => (
                      <span key={s.id} className="st-badge" data-tone="scheduled">
                        v{s.version} from {legalDate(s.effectiveAt)}
                      </span>
                    ))}
                  </div>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-(--st-ink)">
                  <dt className="st-muted">Live</dt>
                  <dd>{doc.current ? `${doc.current.title} · effective ${legalDate(doc.current.effectiveAt)}` : "—"}</dd>
                  <dt className="st-muted">Draft</dt>
                  <dd>{doc.draft ? `Edited ${legalDateTime(doc.draft.updatedAt)}` : "None"}</dd>
                  <dt className="st-muted">Versions</dt>
                  <dd>{doc.publishedCount} published</dd>
                  {coverage && doc.type !== "CONTACT" ? (
                    <>
                      <dt className="st-muted">Accepted</dt>
                      <dd>
                        {coverage.accepted} of {coverage.totalUsers} users
                        {percent !== null ? ` (${percent}%)` : ""}
                        {coverage.baselineVersion ? ` have accepted v${coverage.baselineVersion} or later` : ""}
                      </dd>
                    </>
                  ) : null}
                </dl>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Link href={`/admin/legal/${legalSlug(doc.type)}`} className="st-btn !min-h-11">
                    {doc.draft ? "Continue the draft" : "Edit"}
                  </Link>
                  {doc.current ? (
                    <a href={LEGAL_PAGE_PATH[doc.type]} target="_blank" rel="noopener noreferrer" className="st-ghost">
                      View page
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </>
  );
}
