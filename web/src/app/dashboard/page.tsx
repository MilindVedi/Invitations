"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { SiteFooter } from "@/components/site-footer";
import { RequireAuth } from "@/components/require-auth";
import { trialLength } from "@/lib/business";
import { catalogApi, sitesApi } from "@/lib/api/sites";
import type { ActivationPlan, SiteView } from "@/lib/api/types";
import { useSessionStore } from "@/store/session-store";
import { PlusIcon } from "@/studio/fields";
import { studioFonts } from "@/studio/fonts";
import { occasionInfo } from "@/studio/occasions";
import { catalogEntry } from "@/templates/catalog";
import "@/studio/studio.css";

/** My invitations — each one opens in the editor; "New invitation" goes to the studio. */
function Dashboard() {
  const router = useRouter();
  const { user, logout } = useSessionStore();
  const [sites, setSites] = useState<SiteView[] | null>(null);
  const [plan, setPlan] = useState<ActivationPlan | null>(null);
  const isAdmin = user?.roles.includes("ADMIN") ?? false;

  useEffect(() => {
    sitesApi
      .list()
      .then(setSites)
      .catch((e) => toast.error(errorMessage(e)));
    catalogApi.plan().then(setPlan).catch(() => undefined);
  }, []);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:px-8 sm:py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="st-display text-[1.35rem]">
          WelcomeMe
        </Link>
        <div className="flex items-center gap-3">
          <span className="st-mist hidden text-sm sm:inline">{user?.email}</span>
          {isAdmin ? (
            <Link href="/admin" className="st-ghost">
              Admin
            </Link>
          ) : null}
          <button type="button" className="st-ghost" onClick={() => void logout().then(() => router.replace("/login"))}>
            Sign out
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="st-display st-question">My invitations</h1>
        <Link href="/create" className="st-btn">
          <PlusIcon /> New invitation
        </Link>
      </div>
      {plan ? (
        <p className="st-mist -mt-4 text-sm">
          Making and previewing is free{plan.trialMinutes ? `, and a published invitation is free to share for ${trialLength(plan.trialMinutes)}` : ""}. To keep one live for good: {plan.display}, one time, per invitation.
        </p>
      ) : null}

      {sites === null ? <p className="st-mist">Loading…</p> : null}
      {sites?.length === 0 ? (
        <div className="st-panel flex flex-col items-start gap-4 px-6 py-8">
          <p className="st-display text-2xl">Nothing here yet.</p>
          <p className="st-mist max-w-md">Choose an occasion and a design, add your details, and your invitation is ready to share in a few minutes.</p>
          <Link href="/create" className="st-btn">
            Create your first invitation
          </Link>
        </div>
      ) : null}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sites?.map((site) => {
          const entry = catalogEntry(site.templateKey);
          const swatch = entry?.meta.palettes[0]?.swatch ?? ["#34193d", "#f6b04b"];
          return (
            <li key={site.id}>
              <Link href={`/dashboard/sites/${site.id}`} className="st-tile flex min-h-[12rem] flex-col justify-end p-5" style={{ background: `linear-gradient(150deg, ${swatch[0]}, ${swatch[swatch.length - 1]})` }}>
                <span className="text-xs font-semibold text-(--st-lamp)">
                  {occasionInfo(site.occasion)?.label ?? site.occasion}
                  {entry ? ` in ${entry.meta.name}` : ""}
                </span>
                <span className="st-display mt-1 text-[1.6rem] text-(--st-ivory)">{site.title}</span>
                <span className="mt-2 text-sm text-(--st-ivory)/85">
                  {site.status === "DRAFT" ? "Draft" : site.access === "ACTIVE" ? "Live" : site.access === "TRIAL" ? "Free preview" : "Locked"}
                  {site.status !== "DRAFT" && site.access === "LOCKED" && site.lockedViewsTotal
                    ? `, ${site.lockedViewsTotal} ${site.lockedViewsTotal === 1 ? "guest" : "guests"} tried to open it`
                    : ""}
                  {site.rsvpCount ? `, ${site.rsvpCount} ${site.rsvpCount === 1 ? "reply" : "replies"}` : ""}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <div className={`st-root ${studioFonts} flex flex-col`}>
      <div className="flex-1">
        <RequireAuth>
          <Dashboard />
        </RequireAuth>
      </div>
      <SiteFooter />
    </div>
  );
}
