import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/legal/legal-document";
import { BUSINESS } from "@/lib/business";
import { LEGAL_LABEL } from "@/lib/legal";
import { getLegalDocument } from "@/lib/server/legal";

export const metadata: Metadata = {
  title: "Contact Us — WelcomeMe",
  description: `Reach WelcomeMe support by email at ${BUSINESS.email} or by phone at ${BUSINESS.phone}.`,
};

/** Per request, as the other policy pages (see src/app/terms/page.tsx). */
export const dynamic = "force-dynamic";

/**
 * The CONTACT document from the admin panel, with the business details always
 * shown above it — they must be reachable even when the API is not.
 */
export default async function ContactPage() {
  return (
    <LegalDocumentView
      document={await getLegalDocument("contact")}
      type="CONTACT"
      fallbackTitle={LEGAL_LABEL.CONTACT}
      before={<ContactDetails />}
    />
  );
}

function ContactDetails() {
  const link = "font-semibold text-(--st-ivory) underline decoration-(--st-lamp) decoration-1 underline-offset-[0.25em] hover:decoration-2";
  return (
    <div className="st-panel grid gap-6 px-5 py-6 sm:grid-cols-2 sm:px-8">
      <div>
        <p className="st-mist text-sm">Email</p>
        <a href={`mailto:${BUSINESS.email}`} className={`${link} break-all text-lg`}>
          {BUSINESS.email}
        </a>
      </div>
      <div>
        <p className="st-mist text-sm">Phone</p>
        <a href={BUSINESS.phoneHref} className={`${link} text-lg`}>
          {BUSINESS.phone}
        </a>
      </div>
      <div>
        <p className="st-mist text-sm">Address</p>
        <address className="not-italic">
          {BUSINESS.address.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
      </div>
      <div>
        <p className="st-mist text-sm">Operated by</p>
        <p>
          {BUSINESS.operator} (individual), trading as {BUSINESS.brand}
        </p>
      </div>
    </div>
  );
}
