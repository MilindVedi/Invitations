"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A page heading on the night room, with an optional line under it and actions to the right. */
export function AdminTitle({ title, sub, back, actions }: { title: string; sub?: ReactNode; back?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back}
        <h1 className="st-display text-[clamp(1.8rem,5vw,2.4rem)]">{title}</h1>
        {sub ? <p className="st-mist mt-1 text-sm">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** When the API could not answer — usually the backend is down or not yet deployed with these endpoints. */
export function LoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="st-panel flex flex-wrap items-center justify-between gap-3 px-5 py-4" role="alert">
      <p className="text-sm">Couldn’t load this: {message}</p>
      {onRetry ? (
        <button type="button" className="st-ghost" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

/**
 * A modal on the native <dialog>: the browser traps focus, Esc closes it, and
 * the page behind is inert. `onClose` runs for Esc and the backdrop as well.
 */
export function Dialog({
  open,
  onClose,
  title,
  wide,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  wide?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`st-dialog${wide ? " st-dialog-wide" : ""}`}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the <dialog> itself.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open ? (
        <div className="st-card flex flex-col gap-5 p-6 sm:p-8">
          <h2 className="st-display text-2xl text-(--st-ink)">{title}</h2>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}

export function ArrowUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 15V5m0 0-4.5 4.5M10 5l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 5v10m0 0-4.5-4.5M10 15l4.5-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 6h12M8 6V4.5h4V6m-6 0 .7 9.5h6.6L14 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
