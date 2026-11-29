"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { blankSection, fromEditorState, LegalDraftEditor, toEditorState, type EditorState } from "@/components/admin/legal-draft-editor";
import { AdminTitle, Dialog, LoadError } from "@/components/admin/ui";
import { LegalSections } from "@/components/legal/legal-text";
import { adminLegalApi, type DraftInput } from "@/lib/api/legal";
import {
  LEGAL_LABEL,
  LEGAL_PAGE_PATH,
  legalDateTime,
  legalTypeFromSlug,
  type AdminLegalVersionDetail,
  type AdminLegalVersionRow,
  type ChangeKind,
  type LegalType,
} from "@/lib/legal";
import { BackIcon } from "@/studio/fields";

/** "1.10" > "1.9" — string order gets that wrong. */
function versionOrder(version: string | null): number {
  if (!version) return -1;
  const [major, minor] = version.split(".").map(Number);
  return (major || 0) * 100_000 + (minor || 0);
}

const snapshot = (state: EditorState | null) => (state ? JSON.stringify(fromEditorState(state)) : "");
const versionName = (row: AdminLegalVersionRow) => (row.version ? `v${row.version}` : "Draft");

/**
 * One legal document: its draft (the only thing that can change), a live
 * preview of it, and the full history. Publishing turns the draft into the
 * next version for good; rolling back is restoring an old version into the
 * draft and publishing that, so the history only ever grows. As in JSMF's
 * store admin.
 */
export default function AdminLegalDocumentPage() {
  const params = useParams<{ type: string }>();
  const type = legalTypeFromSlug(params.type) ?? notFound();

  const [rows, setRows] = useState<AdminLegalVersionRow[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [live, setLive] = useState<AdminLegalVersionDetail | null>(null);
  const [form, setForm] = useState<EditorState | null>(null);
  const [saved, setSaved] = useState("");
  /** The version a restored draft came from — kept when the draft is saved again. */
  const [draftBasedOn, setDraftBasedOn] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [viewing, setViewing] = useState<AdminLegalVersionDetail | null>(null);

  // Published versions never change, so their text is fetched once per visit.
  const details = useRef(new Map<string, AdminLegalVersionDetail>());
  const loadDetail = useCallback(async (id: string) => {
    const cached = details.current.get(id);
    if (cached) return cached;
    const detail = await adminLegalApi.version(id);
    if (detail.status === "PUBLISHED") details.current.set(id, detail);
    return detail;
  }, []);

  const draftRow = rows?.find((r) => r.status === "DRAFT") ?? null;

  /** Everything fetched together and applied together, so the history and the draft are from the same moment. */
  const fetchAll = useCallback(async () => {
    const history = await adminLegalApi.history(type);
    const now = Date.now();
    const liveRow = history
      .filter((r) => r.status === "PUBLISHED" && r.effectiveAt && new Date(r.effectiveAt).getTime() <= now)
      .sort((a, b) => versionOrder(b.version) - versionOrder(a.version))[0];
    const draft = history.find((r) => r.status === "DRAFT");
    const [liveDetail, draftDetail] = await Promise.all([liveRow ? loadDetail(liveRow.id) : null, draft ? loadDetail(draft.id) : null]);
    return { history, now, liveDetail, draftDetail };
  }, [type, loadDetail]);

  const apply = useCallback((data: Awaited<ReturnType<typeof fetchAll>>) => {
    const state = data.draftDetail ? toEditorState(data.draftDetail.title, data.draftDetail.sections) : null;
    setRows(data.history);
    setLoadedAt(data.now);
    setLive(data.liveDetail);
    setForm(state);
    setSaved(snapshot(state));
    setDraftBasedOn(data.draftDetail?.basedOnVersionId ?? null);
    setLoadError("");
  }, []);

  const fail = useCallback((e: unknown) => setLoadError(errorMessage(e)), []);
  const load = useCallback(() => fetchAll().then(apply, fail), [fetchAll, apply, fail]);

  useEffect(() => {
    fetchAll().then(apply, fail);
  }, [fetchAll, apply, fail]);

  const dirty = form !== null && snapshot(form) !== saved;

  // Leaving with unsaved text asks first (reload, close, typing a URL).
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function saveDraft(input: DraftInput, message: string): Promise<boolean> {
    setBusy(true);
    try {
      await adminLegalApi.saveDraft(type, input);
      toast.success(message);
      await load();
      return true;
    } catch (e) {
      toast.error(errorMessage(e, "Could not save the draft"));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function startDraft() {
    if (live) {
      await saveDraft({ title: live.title, sections: live.sections, basedOnVersionId: null }, `Draft started from v${live.version}`);
    } else {
      // Nothing published yet: an empty editor, saved when there is something to save.
      setForm({ title: LEGAL_LABEL[type], sections: [blankSection()] });
      setSaved("");
    }
  }

  async function discard() {
    if (!confirm("Discard this draft? Its text is thrown away. Published versions are not affected.")) return;
    setBusy(true);
    try {
      if (draftRow) await adminLegalApi.discardDraft(type);
      toast.success("Draft discarded");
      await load();
    } catch (e) {
      toast.error(errorMessage(e, "Could not discard the draft"));
    } finally {
      setBusy(false);
    }
  }

  async function restore(row: AdminLegalVersionRow) {
    if ((draftRow || form) && !confirm(`Replace the current draft${dirty ? " (including unsaved changes)" : ""} with ${versionName(row)}’s text?`)) return;
    try {
      const detail = await loadDetail(row.id);
      const ok = await saveDraft(
        { title: detail.title, sections: detail.sections, basedOnVersionId: row.id },
        `Draft restored from ${versionName(row)} — publish it to make it live`,
      );
      if (ok) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast.error(errorMessage(e, "Could not load that version"));
    }
  }

  async function view(row: AdminLegalVersionRow) {
    try {
      setViewing(await loadDetail(row.id));
    } catch (e) {
      toast.error(errorMessage(e, "Could not load that version"));
    }
  }

  const draftValid = form ? fromEditorState(form).title.length > 0 && form.sections.length > 0 : false;
  const preview = useMemo(() => (form ? fromEditorState(form) : null), [form]);

  return (
    <>
      <AdminTitle
        back={
          <Link href="/admin/legal" className="st-quiet st-quiet-night -ml-1 mb-1 text-sm">
            <BackIcon /> Legal documents
          </Link>
        }
        title={LEGAL_LABEL[type]}
        sub={
          rows ? (
            <>
              {live ? `Live: v${live.version}` : "Nothing published yet"}
              {draftRow ? " · draft in progress" : ""}
              {dirty ? " · unsaved changes" : ""}
              {live ? (
                <>
                  {" · "}
                  <a href={LEGAL_PAGE_PATH[type]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-[0.2em]">
                    View the page
                  </a>
                </>
              ) : null}
            </>
          ) : undefined
        }
      />

      {loadError ? <LoadError message={loadError} onRetry={() => void load()} /> : null}
      {!rows && !loadError ? <p className="st-mist">Loading…</p> : null}

      {rows ? (
        <div className="flex flex-col gap-10">
          {!form ? (
            <div className="st-card flex flex-col items-start gap-4 p-6 sm:p-8">
              <p className="st-muted max-w-prose">
                There is no draft. Published versions can’t be edited — every change starts as a draft and becomes a new version when
                you publish it.
              </p>
              <button type="button" className="st-btn" disabled={busy} onClick={() => void startDraft()}>
                {live ? `Start a new draft from v${live.version}` : "Start the first draft"}
              </button>
            </div>
          ) : (
            <section aria-label="Draft" className="flex flex-col gap-4">
              <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-(--st-line) bg-(--st-night)/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
                <p className="st-mist text-sm" aria-live="polite">
                  {busy ? "Working…" : dirty ? "Unsaved changes" : draftRow ? `Draft saved ${legalDateTime(draftRow.updatedAt)}` : "Not saved yet"}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="st-ghost !text-[#f2b8b5]" disabled={busy} onClick={() => void discard()}>
                    Discard draft
                  </button>
                  <button
                    type="button"
                    className="st-ghost"
                    disabled={busy || !dirty || !draftValid}
                    title={!draftValid ? "Add a title and at least one section" : undefined}
                    onClick={() => void saveDraft({ ...fromEditorState(form), basedOnVersionId: draftBasedOn }, "Draft saved")}
                  >
                    Save draft
                  </button>
                  <button
                    type="button"
                    className="st-btn !min-h-11"
                    disabled={busy || dirty || !draftRow}
                    title={dirty ? "Save the draft first — publishing uses the saved text" : undefined}
                    onClick={() => setPublishOpen(true)}
                  >
                    Publish…
                  </button>
                </div>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <LegalDraftEditor value={form} onChange={setForm} disabled={busy} />
                <div className="min-w-0">
                  <div className="lg:sticky lg:top-20">
                    <p className="st-mist mb-2 text-sm">Preview — how the page will read{dirty ? " (including unsaved changes)" : ""}</p>
                    <div className="st-card max-h-none overflow-y-auto px-5 py-6 sm:px-8 lg:max-h-[calc(100dvh-8rem)]">
                      <p className="st-display text-[1.8rem] text-(--st-ink)">{preview?.title || "Untitled"}</p>
                      <div className="mt-6">{preview ? <LegalSections sections={preview.sections} /> : null}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          <History rows={rows} liveId={live?.id ?? null} loadedAt={loadedAt} busy={busy} onView={(r) => void view(r)} onRestore={(r) => void restore(r)} />
        </div>
      ) : null}

      <PublishDialog
        type={type}
        open={publishOpen}
        liveVersion={live?.version ?? null}
        onClose={() => setPublishOpen(false)}
        onPublished={() => {
          setPublishOpen(false);
          void load();
        }}
      />

      <Dialog open={viewing !== null} onClose={() => setViewing(null)} title={viewing ? `${viewing.title} — ${viewing.version ? `v${viewing.version}` : "draft"}` : ""} wide>
        {viewing ? (
          <>
            <p className="st-muted text-sm">
              {viewing.publishedAt ? `Published ${legalDateTime(viewing.publishedAt)} · effective ${legalDateTime(viewing.effectiveAt)}` : "Draft"}
              {viewing.changeSummary ? ` · ${viewing.changeSummary}` : ""}
            </p>
            <LegalSections sections={viewing.sections} />
            <button type="button" className="st-ghost self-end" onClick={() => setViewing(null)}>
              Close
            </button>
          </>
        ) : null}
      </Dialog>
    </>
  );
}

function History({
  rows,
  liveId,
  loadedAt,
  busy,
  onView,
  onRestore,
}: {
  rows: AdminLegalVersionRow[];
  liveId: string | null;
  loadedAt: number;
  busy: boolean;
  onView: (row: AdminLegalVersionRow) => void;
  onRestore: (row: AdminLegalVersionRow) => void;
}) {
  return (
    <section aria-labelledby="history-title">
      <h2 id="history-title" className="st-display mb-3 text-2xl">
        History
      </h2>
      <div className="st-card overflow-x-auto p-2 sm:p-4">
        {rows.length === 0 ? (
          <p className="st-muted p-6 text-center">No versions yet.</p>
        ) : (
          <table className="st-table min-w-[48rem]">
            <thead>
              <tr>
                <th scope="col">Version</th>
                <th scope="col">Status</th>
                <th scope="col">Kind</th>
                <th scope="col">What changed</th>
                <th scope="col">Published</th>
                <th scope="col">Effective</th>
                <th scope="col" className="text-right">
                  Accepted
                </th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const scheduled = row.status === "PUBLISHED" && row.effectiveAt !== null && new Date(row.effectiveAt).getTime() > loadedAt;
                const status = row.status === "DRAFT" ? "Draft" : scheduled ? "Scheduled" : row.id === liveId ? "Live" : "Published";
                const tone = { Draft: "draft", Scheduled: "scheduled", Live: "live", Published: undefined }[status];
                return (
                  <tr key={row.id}>
                    <td className="font-semibold whitespace-nowrap">
                      {versionName(row)}
                      {row.basedOn?.version ? <p className="st-muted text-xs font-normal">from v{row.basedOn.version}</p> : null}
                    </td>
                    <td>
                      <span className="st-badge" data-tone={tone}>
                        {status}
                      </span>
                    </td>
                    <td className="text-xs">{row.changeKind ? row.changeKind.toLowerCase() : "—"}</td>
                    <td className="st-muted max-w-72 text-xs">{row.changeSummary ?? "—"}</td>
                    <td className="st-muted text-xs whitespace-nowrap">
                      {legalDateTime(row.publishedAt)}
                      {row.publishedBy ? <p title={row.publishedBy.email}>by {row.publishedBy.name}</p> : null}
                    </td>
                    <td className="st-muted text-xs whitespace-nowrap">{legalDateTime(row.effectiveAt)}</td>
                    <td className="text-right text-xs tabular-nums">{row._count.acceptances}</td>
                    <td>
                      <div className="flex justify-end gap-1 whitespace-nowrap">
                        <button type="button" className="st-quiet !min-h-9 text-sm" onClick={() => onView(row)}>
                          View
                        </button>
                        {row.status === "PUBLISHED" ? (
                          <button type="button" className="st-quiet !min-h-9 text-sm" disabled={busy} onClick={() => onRestore(row)}>
                            Restore as new draft
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

function PublishDialog({
  type,
  open,
  liveVersion,
  onClose,
  onPublished,
}: {
  type: LegalType;
  open: boolean;
  liveVersion: string | null;
  onClose: () => void;
  onPublished: () => void;
}) {
  const [kind, setKind] = useState<ChangeKind>("MINOR");
  const [summary, setSummary] = useState("");
  const [effective, setEffective] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    if (!summary.trim()) return setError("Say in a sentence what changed — readers see it in the version history.");
    let effectiveAt: string | undefined;
    if (effective) {
      const date = new Date(effective);
      if (Number.isNaN(date.getTime())) return setError("That effective date isn’t valid.");
      effectiveAt = date.toISOString();
    }
    setBusy(true);
    setError("");
    try {
      const row = await adminLegalApi.publish(type, { changeKind: kind, changeSummary: summary.trim(), effectiveAt });
      toast.success(`Published ${LEGAL_LABEL[type]} v${row.version}`);
      setSummary("");
      setEffective("");
      setKind("MINOR");
      onPublished();
    } catch (e) {
      // The API explains refusals in plain words (e.g. nothing changed since the live version).
      setError(errorMessage(e, "Could not publish"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={`Publish ${LEGAL_LABEL[type]}`}>
      <form className="flex flex-col gap-5" onSubmit={(e) => void publish(e)}>
        <fieldset className="flex flex-col gap-3" disabled={busy}>
          <legend className="st-label">What kind of change is this?</legend>
          <label className="flex items-start gap-3 rounded-2xl border border-[#e2d2bf] bg-[#fffaf2] p-3">
            <input type="radio" name="kind" value="MINOR" checked={kind === "MINOR"} onChange={() => setKind("MINOR")} className="mt-1 h-4 w-4" />
            <span>
              <span className="font-semibold">Minor</span>
              <span className="st-muted block text-sm">Wording, typos, contact details. Existing acceptances still count.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 rounded-2xl border border-[#e2d2bf] bg-[#fffaf2] p-3">
            <input type="radio" name="kind" value="MAJOR" checked={kind === "MAJOR"} onChange={() => setKind("MAJOR")} className="mt-1 h-4 w-4" />
            <span>
              <span className="font-semibold">Major</span>
              <span className="st-muted block text-sm">Changes what people agree to. Users are asked to accept it again.</span>
            </span>
          </label>
        </fieldset>
        <div>
          <label className="st-label" htmlFor="publish-summary">
            What changed
          </label>
          <textarea
            id="publish-summary"
            className="st-input !min-h-24"
            rows={3}
            maxLength={500}
            value={summary}
            disabled={busy}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Clarified when refunds are issued."
          />
          <p className="st-hint">Shown publicly in the version history.</p>
        </div>
        <div>
          <label className="st-label" htmlFor="publish-effective">
            Effective from (optional)
          </label>
          <input
            id="publish-effective"
            type="datetime-local"
            className="st-input"
            value={effective}
            disabled={busy}
            onChange={(e) => setEffective(e.target.value)}
          />
          <p className="st-hint">Leave empty to make it live now. A future time schedules it; your browser’s time zone is used.</p>
        </div>
        <p className="st-muted text-sm">
          {liveVersion ? `It replaces v${liveVersion}. ` : ""}Published versions can’t be edited or removed afterwards.
        </p>
        {error ? (
          <p className="st-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="st-ghost" disabled={busy} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="st-btn" disabled={busy}>
            {busy ? "Publishing…" : "Publish"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
