"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { errorMessage } from "@/components/auth-shell";
import { AdminTitle } from "@/components/admin/ui";
import { adminLegalApi, adminPricingApi } from "@/lib/api/legal";
import type { AdminLegalOverview, AdminPricing } from "@/lib/legal";

/** The admin front page: one card per area. */
export default function AdminHome() {
  const [legal, setLegal] = useState<AdminLegalOverview | null>(null);
  const [legalError, setLegalError] = useState("");
  const [pricing, setPricing] = useState<AdminPricing | null>(null);
  const [pricingError, setPricingError] = useState("");

  useEffect(() => {
    adminLegalApi.overview().then(setLegal, (e) => setLegalError(errorMessage(e)));
    adminPricingApi.get().then(setPricing, (e) => setPricingError(errorMessage(e)));
  }, []);

  const live = legal?.documents.filter((d) => d.current).length ?? 0;
  const drafts = legal?.documents.filter((d) => d.draft).length ?? 0;

  return (
    <>
      <AdminTitle title="Admin" sub="Legal documents and the price customers pay." />
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/legal" className="st-card flex flex-col gap-2 p-6 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--st-lamp) motion-reduce:transition-none">
          <span className="st-display text-2xl">Legal documents</span>
          <span className="st-muted">
            {legal
              ? `${live} of ${legal.documents.length} published${drafts ? `, ${drafts} draft${drafts === 1 ? "" : "s"} in progress` : ""}`
              : legalError
                ? `Couldn’t load: ${legalError}`
                : "Loading…"}
          </span>
          <span className="mt-2 text-sm font-semibold text-(--st-marigold-ink)">Edit, publish and see who accepted →</span>
        </Link>
        <Link href="/admin/pricing" className="st-card flex flex-col gap-2 p-6 transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--st-lamp) motion-reduce:transition-none">
          <span className="st-display text-2xl">Pricing</span>
          <span className="st-muted">
            {pricing ? `${pricing.name}: ${pricing.display}, one time` : pricingError ? `Couldn’t load: ${pricingError}` : "Loading…"}
          </span>
          <span className="mt-2 text-sm font-semibold text-(--st-marigold-ink)">Change the activation price →</span>
        </Link>
      </div>
    </>
  );
}
