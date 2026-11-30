"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle, Dialog, LoadError } from "@/components/admin/ui";
import { adminLegalApi } from "@/lib/api/legal";
import { LEGAL_LABEL, LEGAL_PAGE_PATH, legalDate, legalDateTime, legalSlug, type AdminLegalOverview } from "@/lib/legal";

/** Every legal document at a glance: what is live, what is waiting, and how many users have accepted it. */
export default function AdminLegalPage() {
  const [data, setData] = useState<AdminLegalOverview | null>(null);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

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

  async function setRequired(acceptanceRequired: boolean) {
    setSaving(true);
    try {
      await adminLegalApi.setSettings({ acceptanceRequired });
      toast.success(acceptanceRequired ? "Acceptance is now mandatory" : "Acceptance is now optional");
      setConfirming(false);
      await load();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AdminTitle
        title="Legal documents"
        actions={
          <Link href="/admin/legal/acceptances" className="st-ghost">
            Acceptance records
          </Link>
        }
      />
      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      {!data && !error ? <p className="st-mist">Loading…</p> : null}
      {data ? (
        <section className="st-card mb-6 flex flex-wrap items-center justify-between gap-4 p-6" aria-labelledby="mandatory-title">
          <div className="max-w-2xl">
            <h2 id="mandatory-title" className="st-display text-[1.35rem] text-(--st-ink)">
              Mandatory acceptance is {data.enforced ? "on" : "off"}
            </h2>
            <p className="st-muted mt-1">
              {data.enforced
                ? "Signed-in users who haven’t accepted the latest major version of the Terms or Privacy Policy see an accept screen and can’t continue until they tick both boxes."
                : "Nobody is stopped. Sign-up and payment show a line saying what pressing the button agrees to, and the counts below show who has accepted."}
            </p>
          </div>
          <button type="button" className={data.enforced ? "st-ghost" : "st-btn"} onClick={() => setConfirming(true)}>
            {data.enforced ? "Make it optional" : "Make it mandatory"}
          </button>
          <Dialog
            open={confirming}
            onClose={() => setConfirming(false)}
            title={data.enforced ? "Make acceptance optional?" : "Make acceptance mandatory?"}
          >
            <p className="st-muted">
              {data.enforced
                ? "Users will no longer be asked to accept before continuing. Acceptances already given stay on record."
                : "Within a minute, every signed-in user who hasn’t accepted the latest major Terms and Privacy Policy will be asked to before they can use their dashboard, edit or pay. Guests viewing invitations are never asked."}
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="st-btn" disabled={saving} onClick={() => void setRequired(!data.enforced)}>
                {saving ? "Saving…" : data.enforced ? "Make it optional" : "Make it mandatory"}
              </button>
              <button type="button" className="st-ghost" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          </Dialog>
        </section>
      ) : null}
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
                        {coverage.baselineVersion ? `, v${coverage.baselineVersion} or later` : ""}
                      </dd>
                      <dt className="st-muted">Not accepted</dt>
                      <dd>{Math.max(0, coverage.totalUsers - coverage.accepted)} users</dd>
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
