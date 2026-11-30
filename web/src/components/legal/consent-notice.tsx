import { LEGAL_PAGE_PATH, type LegalType } from "@/lib/legal";

const LINK_TEXT: Record<LegalType, string> = {
  TERMS: "Terms",
  PRIVACY: "Privacy Policy",
  REFUND: "Refund policy",
  DELIVERY: "Delivery policy",
  CONTACT: "Contact details",
};

/**
 * The line beside a sign-up or payment button that says what pressing it
 * agrees to — JSMF's "By proceeding with payment, you agree to…". There is no
 * box to tick and nothing is recorded: an acceptance in the trail stands only
 * for the accept screen's ticked boxes (LegalGate), which appears once an
 * admin makes acceptance mandatory. See docs/06-legal-documents.md.
 *
 * "signup":   By creating an account, you agree to the Terms and the Privacy Policy.
 * "checkout": By paying, you agree to the Terms and the Refund policy.
 *
 * Links open in a new tab so the form (and any typed code) is not lost.
 * `tone="card"` sits on the studio's ivory cards; `"day"` on the plain pages.
 */
export function ConsentNotice({ kind, tone = "card" }: { kind: "signup" | "checkout"; tone?: "card" | "day" }) {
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
    <p className={`text-[0.95rem] leading-snug ${tone === "card" ? "text-(--st-ink-soft)" : "text-gray-600"}`}>
      {kind === "signup" ? (
        <>
          By creating an account, you agree to the {docLink("TERMS")} and the {docLink("PRIVACY")}.
        </>
      ) : (
        <>
          By paying, you agree to the {docLink("TERMS")} and the {docLink("REFUND")}.
        </>
      )}
    </p>
  );
}
