"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { ConsentCheckbox } from "@/components/legal/consent-checkbox";
import { trialLength } from "@/lib/business";
import { recordAcceptance } from "@/lib/api/legal";
import { catalogApi, sitesApi } from "@/lib/api/sites";
import type { ActivationPlan, InvitationContent, MediaView, RsvpRow, SiteDetail } from "@/lib/api/types";
import { payForActivation } from "@/lib/razorpay";
import { catalogEntry } from "@/templates/catalog";
import { cleanContent, previewSite } from "../draft";
import { BackIcon, CloseIcon, EyeIcon, ReplayIcon, TextInput } from "../fields";
import { LiveFrame } from "../live-frame";
import {
  ComplimentsSection,
  ContactsSection,
  DesignSection,
  EventsSection,
  HeadlineSection,
  HostsSection,
  MessageSection,
  PhotosSection,
  RsvpSection,
  Section,
  StorySection,
} from "./sections";

type SaveState = "saved" | "pending" | "saving" | "error";
const MAX_PHOTO_MB = 8;

/**
 * The editor for a saved invitation: every section of the content as plain
 * fields, saved automatically, with the real template live beside them.
 * Publishing, the one-time activation, sharing and replies live here too.
 */
export function SiteEditor({ id }: { id: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [content, setContent] = useState<InvitationContent | null>(null);
  const [media, setMedia] = useState<MediaView[]>([]);
  const [rsvps, setRsvps] = useState<{ summary: { attending: number; notAttending: number; maybe: number; expectedGuests: number }; rsvps: RsvpRow[] } | null>(null);
  const [plan, setPlan] = useState<ActivationPlan | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState("");
  const [changes, setChanges] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [replay, setReplay] = useState(0);
  const [showOpening, setShowOpening] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [consentMissing, setConsentMissing] = useState(false);
  const latest = useRef<InvitationContent | null>(null);

  useEffect(() => {
    Promise.all([sitesApi.get(id), sitesApi.media(id)])
      .then(([detail, photos]) => {
        setSite(detail);
        setContent(detail.content);
        latest.current = detail.content;
        setMedia(photos);
      })
      .catch((e) => toast.error(errorMessage(e)));
    sitesApi.rsvps(id).then(setRsvps).catch(() => undefined);
    catalogApi.plan().then(setPlan).catch(() => undefined);
  }, [id]);

  const save = useCallback(async () => {
    const next = latest.current;
    if (!next) return;
    setSaveState("saving");
    try {
      const saved = await sitesApi.update(id, { content: cleanContent(next) });
      setSite(saved);
      setSaveError("");
      setSaveState(latest.current === next ? "saved" : "pending");
    } catch (e) {
      setSaveError(errorMessage(e));
      setSaveState("error");
    }
  }, [id]);

  // Autosave a moment after the last change.
  useEffect(() => {
    if (changes === 0) return;
    const timer = window.setTimeout(() => void save(), 900);
    return () => window.clearTimeout(timer);
  }, [changes, save]);

  function edit(next: InvitationContent) {
    latest.current = next;
    setContent(next);
    setSaveState("pending");
    setChanges((n) => n + 1);
  }

  async function flush() {
    if (saveState === "pending" || saveState === "error") await save();
  }

  async function upload(files: File[]): Promise<MediaView[]> {
    const added: MediaView[] = [];
    setUploading(true);
    for (const file of files) {
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        toast.error(`${file.name} is over ${MAX_PHOTO_MB} MB — choose a smaller photo.`);
        continue;
      }
      try {
        added.push(await sitesApi.uploadMedia(id, file));
      } catch (e) {
        toast.error(errorMessage(e));
      }
    }
    setUploading(false);
    if (added.length) setMedia((current) => [...current, ...added]);
    return added;
  }

  async function removeMedia(mediaId: string) {
    if (!content) return;
    // Content may not point at a deleted photo (the API refuses it), so take it out first.
    edit({
      ...content,
      hero: { ...content.hero, coverMediaId: content.hero.coverMediaId === mediaId ? null : content.hero.coverMediaId },
      hosts: content.hosts.map((h) => (h.photoMediaId === mediaId ? { ...h, photoMediaId: null } : h)),
      story: content.story.map((s) => (s.mediaId === mediaId ? { ...s, mediaId: null } : s)),
      gallery: content.gallery.filter((g) => g !== mediaId),
    });
    await save();
    try {
      await sitesApi.removeMedia(id, mediaId);
      setMedia((current) => current.filter((m) => m.id !== mediaId));
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function run(action: () => Promise<unknown>, success?: string) {
    setBusy(true);
    try {
      await flush();
      await action();
      if (success) toast.success(success);
      setSite(await sitesApi.get(id));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function changeTemplate(templateKey: string) {
    if (!site || !content || templateKey === site.templateKey) return;
    await flush();
    try {
      const palettes = catalogEntry(templateKey)?.meta.palettes ?? [];
      const keep = palettes.some((p) => p.key === content.theme.palette);
      const next = keep ? content : { ...content, theme: { ...content.theme, palette: palettes[0]?.key } };
      const saved = await sitesApi.update(id, { templateKey, content: cleanContent(next) });
      setSite(saved);
      setContent(next);
      latest.current = next;
      setShowOpening(true);
      setReplay((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  async function activate() {
    if (!agreed) {
      setConsentMissing(true);
      return;
    }
    await run(async () => {
      const session = await sitesApi.checkout(id);
      // The box was ticked for this payment; the receipt names its order. Never blocks paying.
      recordAcceptance({ documents: ["TERMS", "REFUND"], context: "CHECKOUT", orderId: session.orderId });
      const outcome = await payForActivation(session, `Activate “${site?.title}”`);
      if (outcome.status === "paid") toast.success("Your invitation is activated — it stays live for good.");
      else if (outcome.status === "pending") toast.message(outcome.message);
      else if (outcome.status === "failed") toast.error(outcome.message);
    });
  }

  const mediaMap = useMemo(() => Object.fromEntries(media.map((m) => [m.id, m.url])), [media]);
  const preview = useMemo(
    () =>
      site && content
        ? previewSite({ templateKey: site.templateKey, occasion: site.occasion, content, media: mediaMap, slug: `edit-${site.slug}`, withSamples: false }).site
        : null,
    [site, content, mediaMap],
  );

  if (!site || !content || !preview) {
    return <p className="st-mist p-8">Opening your invitation…</p>;
  }

  const published = site.status === "PUBLISHED";
  const replayOpening = () => {
    setShowOpening(true);
    setReplay((r) => r + 1);
  };

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-30 border-b border-(--st-line) bg-(--st-night)/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-8">
          <Link href="/dashboard" className="st-ghost !border-transparent !px-2" aria-label="My invitations">
            <BackIcon />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="st-display truncate text-[1.25rem]">{content.hero.title || site.title}</p>
            <p className="st-mist flex flex-wrap gap-x-3 text-sm">
              <StatusLine site={site} />
              <SaveLine state={saveState} />
            </p>
          </div>
          <div className="flex items-center gap-2">
            {published && site.access !== "LOCKED" ? <ShareButtons url={site.publicUrl} /> : null}
            {!published || site.hasUnpublishedChanges ? (
              <button type="button" className="st-btn" disabled={busy} onClick={() => void run(() => sitesApi.publish(id), published ? "Your changes are live" : "Published — share your link!")}>
                {published ? "Publish changes" : "Publish"}
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-6 pb-28 sm:px-8 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:pb-12">
        <div className="flex min-w-0 flex-col gap-4">
          <AnimatePresence>
            {search.get("welcome") && !published ? (
              <motion.div className="st-panel px-5 py-4" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className="st-display text-xl">Your invitation is saved.</p>
                <p className="st-mist mt-1">
                  Add anything else below, then publish to get your link. Once it’s published you have{" "}
                  {plan ? trialLength(plan.trialMinutes) : "a little while"} free to share and test it
                  {plan ? `; to keep it live after that, it’s ${plan.display}, one time` : ""}.
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {!site.activatedAt && site.firstPublishedAt ? (
            <form
              className="st-card flex flex-col gap-4 px-6 py-5"
              aria-labelledby="activate-title"
              onSubmit={(e) => {
                e.preventDefault();
                void activate();
              }}
            >
              <div>
                <p id="activate-title" className="st-display text-xl text-(--st-ink)">
                  {plan ? `Keep it live — ${plan.display}, one time` : "Keep it live"}
                </p>
                <p className="st-muted mt-1">
                  {site.access === "LOCKED"
                    ? "The free preview has ended, so guests can’t open it. Activate it once and it stays live for good."
                    : "Activate once and your invitation stays live for good — no subscription, nothing more to pay."}
                </p>
              </div>
              <ConsentCheckbox
                kind="checkout"
                checked={agreed}
                invalid={consentMissing && !agreed}
                onChange={(value) => {
                  setAgreed(value);
                  if (value) setConsentMissing(false);
                }}
              />
              <button type="submit" className="st-btn self-start" disabled={busy}>
                {plan ? `Pay ${plan.display} and activate` : "Activate"}
              </button>
            </form>
          ) : null}

          {saveState === "error" ? (
            <div className="st-panel flex items-center justify-between gap-3 border-[#b3261e] px-5 py-3" role="alert">
              <p className="text-sm">Not saved: {saveError}</p>
              <button type="button" className="st-ghost" onClick={() => void save()}>
                Try again
              </button>
            </div>
          ) : null}

          <HeadlineSection content={content} edit={edit} occasion={site.occasion} />
          <EventsSection content={content} edit={edit} />
          <PhotosSection content={content} edit={edit} media={media} upload={upload} removeMedia={(m) => void removeMedia(m)} uploading={uploading} />
          <MessageSection content={content} edit={edit} />
          <HostsSection content={content} edit={edit} />
          <StorySection content={content} edit={edit} media={media} />
          <RsvpSection content={content} edit={edit} />
          <ContactsSection content={content} edit={edit} />
          <ComplimentsSection content={content} edit={edit} />
          <DesignSection content={content} edit={edit} templateKey={site.templateKey} occasion={site.occasion} onTemplate={(k) => void changeTemplate(k)} />
          <RepliesList rsvps={rsvps} />
          <SettingsSection site={site} busy={busy} run={run} onDeleted={() => router.replace("/dashboard")} onSaved={setSite} />
        </div>

        <aside className="relative hidden h-[calc(100dvh-7rem)] min-h-[34rem] lg:sticky lg:top-24 lg:flex lg:flex-col">
          <div className="st-lamp left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2" />
          <div className="relative min-h-0 flex-1">
            <LiveFrame site={preview} replay={replay} skipIntro={!showOpening} maxScale={0.92} />
          </div>
          <div className="relative flex justify-center gap-2 pt-3">
            <button type="button" className="st-ghost !min-h-10 text-sm" onClick={replayOpening}>
              <ReplayIcon /> Play the opening
            </button>
            {published ? (
              <a className="st-ghost !min-h-10 text-sm" href={site.publicUrl} target="_blank" rel="noopener noreferrer">
                Open the live page
              </a>
            ) : null}
          </div>
        </aside>
      </div>

      <button type="button" className="st-btn fixed right-4 bottom-4 z-40 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.6)] lg:hidden" onClick={() => setSheet(true)}>
        <EyeIcon /> See it live
      </button>
      <AnimatePresence>
        {sheet ? (
          <motion.div
            className="st-sheet lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Your invitation, live"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <button type="button" className="st-ghost" onClick={() => setSheet(false)} autoFocus>
                <CloseIcon /> Back to editing
              </button>
              <button type="button" className="st-ghost" onClick={replayOpening} aria-label="Play the opening">
                <ReplayIcon />
              </button>
            </div>
            <div className="relative min-h-0 flex-1 px-2 pb-2">
              <LiveFrame site={preview} replay={replay} skipIntro={!showOpening} bare />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}

function StatusLine({ site }: { site: SiteDetail }) {
  if (site.status === "DRAFT") return <span>Draft, only you can see it</span>;
  if (site.access === "ACTIVE") return <span className="text-(--st-lamp)">Live</span>;
  if (site.access === "LOCKED") return <span className="text-(--st-marigold)">Locked until activated</span>;
  const until = site.trialEndsAt
    ? new Date(site.trialEndsAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    : null;
  return <span className="text-(--st-lamp)">Free preview{until ? ` until ${until}` : ""}</span>;
}

function SaveLine({ state }: { state: SaveState }) {
  const text = state === "saving" ? "Saving…" : state === "pending" ? "Unsaved changes" : state === "error" ? "Not saved" : "All changes saved";
  return <span aria-live="polite">{text}</span>;
}

function ShareButtons({ url }: { url: string }) {
  return (
    <>
      <a className="st-ghost hidden sm:inline-flex" href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${url}`)}`} target="_blank" rel="noopener noreferrer">
        Share on WhatsApp
      </a>
      <button
        type="button"
        className="st-ghost"
        onClick={() =>
          void navigator.clipboard.writeText(url).then(
            () => toast.success("Link copied"),
            () => toast.error("Could not copy — the link is " + url),
          )
        }
      >
        Copy link
      </button>
    </>
  );
}

function RepliesList({ rsvps }: { rsvps: { summary: { attending: number; notAttending: number; maybe: number; expectedGuests: number }; rsvps: RsvpRow[] } | null }) {
  const label = { ATTENDING: "Coming", NOT_ATTENDING: "Can’t come", MAYBE: "Maybe" } as const;
  return (
    <Section title="Who’s coming" summary={rsvps ? `${rsvps.summary.expectedGuests} guests expected from ${rsvps.rsvps.length} replies` : "Loading…"}>
      {!rsvps || rsvps.rsvps.length === 0 ? (
        <p className="st-muted">No replies yet. They appear here as guests respond.</p>
      ) : (
        <>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              ["Coming", rsvps.summary.attending],
              ["Maybe", rsvps.summary.maybe],
              ["Can’t come", rsvps.summary.notAttending],
            ].map(([term, value]) => (
              <div key={term} className="rounded-2xl bg-[#fffaf2] p-3">
                <dt className="st-muted text-sm">{term}</dt>
                <dd className="st-display text-2xl text-(--st-ink)">{value}</dd>
              </div>
            ))}
          </dl>
          <ul className="divide-y divide-[#eadccb]">
            {rsvps.rsvps.map((r) => (
              <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <span className="font-semibold">
                  {r.name}
                  {r.response === "ATTENDING" && r.guestCount > 1 ? <span className="st-muted font-normal"> with {r.guestCount - 1} more</span> : null}
                </span>
                <span className="st-muted text-sm">{label[r.response]}</span>
                {r.message ? <p className="st-muted w-full text-sm">“{r.message}”</p> : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

function SettingsSection({
  site,
  busy,
  run,
  onDeleted,
  onSaved,
}: {
  site: SiteDetail;
  busy: boolean;
  run: (action: () => Promise<unknown>, success?: string) => Promise<void>;
  onDeleted: () => void;
  onSaved: (site: SiteDetail) => void;
}) {
  const [title, setTitle] = useState(site.title);
  const [slug, setSlug] = useState(site.slug);
  const [error, setError] = useState("");
  const changed = title.trim() !== site.title || slug.trim() !== site.slug;

  async function saveSettings() {
    setError("");
    try {
      onSaved(await sitesApi.update(site.id, { title: title.trim(), slug: slug.trim().toLowerCase() }));
      toast.success("Saved");
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <Section title="Link and settings" summary={site.publicUrl}>
      <TextInput
        label="Your link"
        value={slug}
        maxLength={40}
        onChange={(v) => setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
        hint={`Guests open ${site.publicUrl.replace(site.slug, slug || site.slug)}. Letters, numbers and hyphens.`}
      />
      <TextInput label="Name in your dashboard" value={title} maxLength={200} onChange={setTitle} hint="Only you see this." />
      {error ? <p className="st-error">{error}</p> : null}
      <button type="button" className="st-btn self-start" disabled={!changed} onClick={() => void saveSettings()}>
        Save link and name
      </button>
      <div className="flex flex-wrap gap-2 border-t border-[#e6d7c4] pt-5">
        {site.status === "PUBLISHED" ? (
          <button type="button" className="st-ghost" disabled={busy} onClick={() => void run(() => sitesApi.unpublish(site.id), "Unpublished — guests can no longer open it")}>
            Unpublish
          </button>
        ) : null}
        <button
          type="button"
          className="st-ghost !text-(--st-danger)"
          disabled={busy}
          onClick={() => {
            if (confirm("Delete this invitation? It goes offline for guests straight away and leaves your dashboard. If you change your mind, contact support to restore it.")) {
              void sitesApi.remove(site.id).then(onDeleted, (e) => toast.error(errorMessage(e)));
            }
          }}
        >
          Delete invitation
        </button>
      </div>
    </Section>
  );
}
