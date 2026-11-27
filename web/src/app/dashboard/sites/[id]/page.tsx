"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { RequireAuth } from "@/components/require-auth";
import { catalogApi, sitesApi } from "@/lib/api/sites";
import type { ActivationPlan, MediaView, RsvpRow, SiteDetail } from "@/lib/api/types";
import { payForActivation } from "@/lib/razorpay";

/**
 * PLACEHOLDER EDITOR — functional, not designed. The content is edited as raw
 * JSON so every backend capability (validation, photos, publish, activation,
 * RSVPs) can be exercised before the real editor UI exists. Replace with the
 * designed editor; the API calls stay the same.
 */
function Editor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [json, setJson] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [media, setMedia] = useState<MediaView[]>([]);
  const [rsvps, setRsvps] = useState<RsvpRow[]>([]);
  const [plan, setPlan] = useState<ActivationPlan | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([sitesApi.get(id), sitesApi.media(id), sitesApi.rsvps(id)]).then(([detail, photos, rsvpList]) => {
        setSite(detail);
        setJson(JSON.stringify(detail.content, null, 2));
        setTitle(detail.title);
        setSlug(detail.slug);
        setMedia(photos);
        setRsvps(rsvpList.rsvps);
      }),
    [id],
  );

  useEffect(() => {
    load().catch((e) => toast.error(errorMessage(e)));
    catalogApi.plan().then(setPlan).catch(() => undefined);
  }, [load]);

  async function run(action: () => Promise<unknown>, success?: string) {
    setBusy(true);
    try {
      await action();
      if (success) toast.success(success);
      await load();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    let content;
    try {
      content = JSON.parse(json);
    } catch {
      return toast.error("The content is not valid JSON.");
    }
    await run(() => sitesApi.update(id, { title, slug, content }), "Saved");
  }

  async function activate() {
    await run(async () => {
      const session = await sitesApi.checkout(id);
      const outcome = await payForActivation(session, `Activate “${site?.title}”`);
      if (outcome.status === "paid") toast.success("Your invitation is activated!");
      else if (outcome.status === "pending") toast.message(outcome.message);
      else if (outcome.status === "failed") toast.error(outcome.message);
    });
  }

  if (!site) return <p className="p-8 text-sm text-gray-500">Loading…</p>;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10">
      <Link href="/dashboard" className="text-sm text-brand">
        ← My invitations
      </Link>

      <section className="card flex flex-col gap-2 text-sm">
        <p>
          <b>Status:</b> {site.status === "DRAFT" ? "Draft (not public)" : `Published — ${site.access}`}
          {site.access === "TRIAL" && site.trialEndsAt && ` (free preview until ${new Date(site.trialEndsAt).toLocaleString()})`}
        </p>
        <p>
          <b>Public link:</b>{" "}
          <a className="text-brand" href={site.publicUrl} target="_blank" rel="noreferrer">
            {site.publicUrl}
          </a>
        </p>
        {site.hasUnpublishedChanges && site.status === "PUBLISHED" && <p className="text-amber-700">You have unpublished changes.</p>}
        <p>
          <b>Visits while locked:</b> {site.lockedViewsTotal} · <b>RSVPs:</b> {site.rsvpCount}
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <button className="btn" disabled={busy} onClick={() => void run(() => sitesApi.publish(id), "Published")}>
            Publish
          </button>
          {site.status === "PUBLISHED" && (
            <button className="btn-outline" disabled={busy} onClick={() => void run(() => sitesApi.unpublish(id), "Unpublished")}>
              Unpublish
            </button>
          )}
          {!site.activatedAt && site.firstPublishedAt && (
            <button className="btn" disabled={busy} onClick={() => void activate()}>
              Activate{plan ? ` — ${plan.display} one-time` : ""}
            </button>
          )}
          <a
            className="btn-outline"
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${site.publicUrl}`)}`}
          >
            Share on WhatsApp
          </a>
          <button
            className="btn-outline text-red-700"
            disabled={busy}
            onClick={() => {
              if (confirm("Delete this invitation, its photos and RSVPs?")) {
                void sitesApi.remove(id).then(() => router.replace("/dashboard"));
              }
            }}
          >
            Delete
          </button>
        </div>
        {search.get("activate") && !site.activatedAt && <p className="text-brand">Activate below to make it visible to every guest.</p>}
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold">Details</h2>
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dashboard name" />
        <input className="field" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="address (subdomain)" />
        <textarea className="field h-96 font-mono text-xs" value={json} onChange={(e) => setJson(e.target.value)} />
        <button className="btn self-start" disabled={busy} onClick={() => void save()}>
          Save draft
        </button>
      </section>

      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold">Photos</h2>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void run(() => sitesApi.uploadMedia(id, file), "Uploaded");
            e.target.value = "";
          }}
        />
        <div className="grid grid-cols-3 gap-2">
          {media.map((m) => (
            <figure key={m.id} className="text-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt="" className="aspect-square w-full rounded object-cover" />
              <figcaption className="mt-1 flex justify-between gap-1 break-all">
                <code>{m.id}</code>
                <button className="text-red-700" onClick={() => void run(() => sitesApi.removeMedia(id, m.id))}>
                  ✕
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="text-xs text-gray-500">Put a photo id into hero.coverMediaId or gallery in the JSON above.</p>
      </section>

      <section className="card flex flex-col gap-2 text-sm">
        <h2 className="font-semibold">RSVPs</h2>
        {rsvps.length === 0 && <p className="text-gray-500">None yet.</p>}
        {rsvps.map((r) => (
          <p key={r.id}>
            {r.name} — {r.response} ({r.guestCount}) {r.message && `· “${r.message}”`}
          </p>
        ))}
      </section>
    </main>
  );
}

export default function EditorPage() {
  return (
    <RequireAuth>
      <Suspense fallback={null}>
        <Editor />
      </Suspense>
    </RequireAuth>
  );
}
