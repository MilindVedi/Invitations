"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { RequireAuth } from "@/components/require-auth";
import { catalogApi, sitesApi } from "@/lib/api/sites";
import type { OccasionOption, SiteView, TemplateSummary } from "@/lib/api/types";
import { useSessionStore } from "@/store/session-store";

/**
 * Placeholder dashboard: my sites, and "Choose occasion → Select template" to
 * create one. Functional only — the real UI comes with the designs.
 */
function Dashboard() {
  const router = useRouter();
  const { user, logout } = useSessionStore();
  const [sites, setSites] = useState<SiteView[] | null>(null);
  const [occasions, setOccasions] = useState<OccasionOption[]>([]);
  const [occasion, setOccasion] = useState<string>("");
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);

  useEffect(() => {
    sitesApi.list().then(setSites).catch((e) => toast.error(errorMessage(e)));
    catalogApi.occasions().then(setOccasions).catch(() => undefined);
  }, []);

  function chooseOccasion(next: string) {
    setOccasion(next);
    setTemplates([]);
    if (next) catalogApi.templates(next).then(setTemplates).catch((e) => toast.error(errorMessage(e)));
  }

  async function create(templateKey: string) {
    try {
      const site = await sitesApi.create({ templateKey });
      router.push(`/dashboard/sites/${site.id}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-10">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">WelcomeMe</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
        <button className="btn-outline" onClick={() => void logout().then(() => router.replace("/login"))}>
          Sign out
        </button>
      </header>

      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold">Create a new invitation</h2>
        <select className="field" value={occasion} onChange={(e) => chooseOccasion(e.target.value)}>
          <option value="">Choose an occasion…</option>
          {occasions.map((o) => (
            <option key={o.key} value={o.key} disabled={o.templateCount === 0}>
              {o.label}
              {o.templateCount === 0 ? " (coming soon)" : ""}
            </option>
          ))}
        </select>
        {templates.map((t) => (
          <div key={t.key} className="flex items-center justify-between rounded-md border border-gray-200 p-3">
            <div>
              <p className="font-medium">{t.name}</p>
              <p className="text-sm text-gray-500">{t.description}</p>
            </div>
            <button className="btn" onClick={() => void create(t.key)}>
              Use this
            </button>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">My invitations</h2>
        {sites === null && <p className="text-sm text-gray-500">Loading…</p>}
        {sites?.length === 0 && <p className="text-sm text-gray-500">No invitations yet.</p>}
        {sites?.map((site) => (
          <Link key={site.id} href={`/dashboard/sites/${site.id}`} className="card flex items-center justify-between hover:border-brand">
            <div>
              <p className="font-medium">{site.title}</p>
              <p className="text-sm text-gray-500">{site.publicUrl}</p>
            </div>
            <span className="text-xs font-semibold text-gray-600">
              {site.status === "DRAFT" ? "Draft" : site.access}
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
