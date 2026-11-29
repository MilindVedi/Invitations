"use client";

import { useId } from "react";
import { LEGAL_PAGE_PATH, type LegalType } from "@/lib/legal";

const LINK_TEXT: Record<LegalType, string> = {
  TERMS: "Terms",
  PRIVACY: "Privacy Policy",
  REFUND: "Refund policy",
  DELIVERY: "Delivery policy",
  CONTACT: "Contact details",
};

/**
 * The consent box before an account or a payment. Starts unticked, is
 * required, and is the only thing that may lead to a POST /legal/accept — the
 * record must stand for a click the person actually made.
 *
 * "signup":   I agree to the Terms and have read the Privacy Policy.
 * "checkout": I agree to the Terms and the Refund policy.
 *
 * Links open in a new tab so the form (and any typed code) is not lost.
 * `tone="card"` sits on the studio's ivory cards; `"day"` on the plain pages.
 */
export function ConsentCheckbox({
  kind,
  checked,
  onChange,
  tone = "card",
  invalid = false,
}: {
  kind: "signup" | "checkout";
  checked: boolean;
  onChange: (checked: boolean) => void;
  tone?: "card" | "day";
  /** Set after a submit without the box ticked, to point at it. */
  invalid?: boolean;
}) {
  const id = useId();
  const linkClass =
    tone === "card"
      ? "font-semibold text-(--st-marigold-ink) underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
      : "font-semibold text-brand underline underline-offset-2";
  const docLink = (type: LegalType) => (
    <a href={LEGAL_PAGE_PATH[type]} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {LINK_TEXT[type]}
    </a>
  );

  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        required
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`mt-0.5 h-5 w-5 shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2 ${
          tone === "card" ? "accent-(--st-marigold-ink) focus-visible:outline-(--st-marigold-ink)" : "accent-brand focus-visible:outline-brand"
        }`}
      />
      <div className="text-[0.95rem] leading-snug">
        <label htmlFor={id} className={tone === "card" ? "text-(--st-ink)" : "text-gray-800"}>
          {kind === "signup" ? (
            <>
              I agree to the {docLink("TERMS")} and have read the {docLink("PRIVACY")}.
            </>
          ) : (
            <>
              I agree to the {docLink("TERMS")} and the {docLink("REFUND")}.
            </>
          )}
        </label>
        {invalid ? (
          <p id={`${id}-error`} className={tone === "card" ? "st-error mt-1" : "mt-1 text-sm text-red-600"}>
            Please tick the box to continue.
          </p>
        ) : null}
      </div>
    </div>
  );
}
