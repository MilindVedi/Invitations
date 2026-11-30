"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { LEGAL_REQUIRED_EVENT } from "@/lib/api/client";
import { legalApi } from "@/lib/api/legal";
import { LEGAL_PAGE_PATH, type LegalMe, type LegalType } from "@/lib/legal";
import { useSessionStore } from "@/store/session-store";

/** What each box says; the link opens the document in a new tab. */
const AGREEMENT: Partial<Record<LegalType, { before: string; link: string }>> = {
  TERMS: { before: "I agree to the", link: "Terms" },
  PRIVACY: { before: "I have read the", link: "Privacy Policy" },
  REFUND: { before: "I have read the", link: "Refund policy" },
  DELIVERY: { before: "I have read the", link: "Delivery policy" },
};

const noticeKey = (type: LegalType, version: string) => `welcomeme.legal-notice:${type}:${version}`;

function isDismissed(type: LegalType, version: string): boolean {
  try {
    return window.localStorage.getItem(noticeKey(type, version)) === "1";
  } catch {
    return false;
  }
}

/**
 * Asks a signed-in user to accept the Terms and Privacy Policy — ported from
 * JSMF's LegalGate. It only blocks when the backend says they must
 * (`required`), which is never while an admin keeps acceptance optional; then
 * it shows at most a dismissible "we've updated…" notice for a newer version
 * than the one they accepted.
 *
 * Status is read on mount and again whenever an API call is refused with
 * LEGAL_ACCEPTANCE_REQUIRED (the client fires LEGAL_REQUIRED_EVENT), so a
 * switch flipped or a document published mid-session is caught on the next
 * request. Mounted by RequireAuth, on every signed-in page.
 */
export function LegalGate() {
  const userId = useSessionStore((s) => s.user?.id ?? null);
  const logout = useSessionStore((s) => s.logout);
  // Tagged with whose status it is, so an account switch never shows the previous user's state.
  const [loaded, setLoaded] = useState<{ userId: string; status: LegalMe } | null>(null);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const status = loaded && loaded.userId === userId ? loaded.status : null;

  const refresh = useCallback(
    (forUser: string) =>
      legalApi
        .me()
        .then((next) => setLoaded({ userId: forUser, status: next }))
        // Unreachable or signed out mid-request: show nothing rather than block on a guess.
        .catch(() => undefined),
    [],
  );

  useEffect(() => {
    if (!userId) return;
    void refresh(userId);
    const onRequired = () => void refresh(userId);
    window.addEventListener(LEGAL_REQUIRED_EVENT, onRequired);
    return () => window.removeEventListener(LEGAL_REQUIRED_EVENT, onRequired);
  }, [userId, refresh]);

  if (!userId || !status) return null;

  const required = status.documents.filter((doc) => doc.required);
  if (required.length > 0) {
    return (
      <AcceptDialog
        key={userId}
        required={required}
        everAccepted={status.documents.some((doc) => doc.accepted !== null)}
        onAccepted={async () => {
          await refresh(userId);
          // Whatever was refused while the screen was up works now; reload to fetch it.
          window.location.reload();
        }}
        onSignOut={() => void logout()}
      />
    );
  }

  // A newer version than the one accepted: a notice, never a block.
  const updated = status.documents.find(
    (doc) =>
      doc.hasUpdate &&
      !dismissed.has(noticeKey(doc.type, doc.current.version)) &&
      !isDismissed(doc.type, doc.current.version),
  );
  if (!updated) return null;

  const dismiss = () => {
    const key = noticeKey(updated.type, updated.current.version);
    try {
      window.localStorage.setItem(key, "1");
    } catch {
      // Blocked storage: dismissed for this page load only.
    }
    setDismissed((current) => new Set(current).add(key));
  };

  return (
    <div className="fixed inset-x-0 bottom-4 z-[90] flex justify-center px-4">
      <div role="status" className="st-card flex max-w-xl items-center gap-3 py-2 pr-2 pl-5 text-sm">
        <p className="text-(--st-ink)">
          We’ve updated our {updated.current.title}.{" "}
          <a href={LEGAL_PAGE_PATH[updated.type]} target="_blank" rel="noopener noreferrer" className="font-semibold text-(--st-marigold-ink) underline underline-offset-2">
            See what changed
          </a>
        </p>
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="st-icon-btn shrink-0 !h-9 !w-9">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** The blocking screen: one unticked box per required document, and no way to close it except signing out. */
function AcceptDialog({
  required,
  everAccepted,
  onAccepted,
  onSignOut,
}: {
  required: LegalMe["documents"];
  everAccepted: boolean;
  onAccepted: () => Promise<void>;
  onSignOut: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ticked, setTicked] = useState<Set<LegalType>>(new Set());
  const [busy, setBusy] = useState(false);
  const allTicked = required.every((doc) => ticked.has(doc.type));

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const toggle = (type: LegalType) =>
    setTicked((current) => {
      const next = new Set(current);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });

  const accept = async () => {
    setBusy(true);
    try {
      await legalApi.accept({ documents: required.map((doc) => doc.type), context: everAccepted ? "RE_ACCEPT" : "SIGNUP" });
      await onAccepted();
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="st-dialog"
      aria-labelledby="legal-gate-title"
      // Esc would close a native dialog; this one stays until accepted.
      onCancel={(e) => e.preventDefault()}
    >
      <div className="st-card flex flex-col gap-5 p-6 sm:p-8">
        <div>
          <h2 id="legal-gate-title" className="st-display text-2xl text-(--st-ink)">
            {everAccepted ? "We’ve updated our terms" : "Before you continue"}
          </h2>
          <p className="st-muted mt-1">Please read and accept these to keep using WelcomeMe.</p>
        </div>
        <div className="flex flex-col gap-4">
          {required.map((doc) => {
            const words = AGREEMENT[doc.type] ?? { before: "I have read the", link: doc.current.title };
            return (
              <div key={doc.type}>
                <label className="flex cursor-pointer items-start gap-3 text-[0.95rem] text-(--st-ink)">
                  <input type="checkbox" checked={ticked.has(doc.type)} onChange={() => toggle(doc.type)} className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>
                    {words.before}{" "}
                    <a href={LEGAL_PAGE_PATH[doc.type]} target="_blank" rel="noopener noreferrer" className="font-semibold text-(--st-marigold-ink) underline underline-offset-2">
                      {words.link}
                    </a>
                    {doc.accepted ? ` (version ${doc.current.version})` : ""}
                  </span>
                </label>
                {doc.accepted && doc.current.changeSummary ? <p className="st-muted mt-1 pl-8 text-sm">{doc.current.changeSummary}</p> : null}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="st-btn" disabled={!allTicked || busy} onClick={() => void accept()}>
            {busy ? "One moment…" : "Accept and continue"}
          </button>
          <button type="button" className="st-quiet" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </dialog>
  );
}
