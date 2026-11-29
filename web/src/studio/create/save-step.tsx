"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/components/auth-shell";
import { ConsentCheckbox } from "@/components/legal/consent-checkbox";
import { accountApi, googleAuth } from "@/lib/api/auth";
import { recordAcceptance, rememberSignupConsent } from "@/lib/api/legal";
import { sitesApi } from "@/lib/api/sites";
import { useSessionStore } from "@/store/session-store";
import { catalogEntry } from "@/templates/catalog";
import { cleanContent, clearDraft, localPhotoIds, swapPhotoIds, type StudioDraft } from "../draft";
import { TextInput } from "../fields";
import { clearPhotos, loadPhoto } from "../photo-store";

type Phase = "form" | "code" | "saving";

/**
 * The last card: the invitation is made; saving it needs an account. Sign-up
 * and sign-in happen right here (Google leaves and comes back to this step —
 * the draft and photos wait in this browser). Then the site is created, the
 * photos uploaded and the details written, and the owner lands in the editor.
 * A new account needs the Terms/Privacy box ticked (email or Google); the
 * acceptance is recorded once the account exists and never holds up saving.
 */
export function SaveStep({ draft }: { draft: StudioDraft }) {
  const router = useRouter();
  const { user, ready, restore, login, adopt } = useSessionStore();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [phase, setPhase] = useState<Phase>("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [google, setGoogle] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [consentMissing, setConsentMissing] = useState(false);

  useEffect(() => {
    void restore();
    accountApi
      .methods()
      .then((m) => setGoogle(m.google))
      .catch(() => setGoogle(false));
  }, [restore]);

  async function finish() {
    setPhase("saving");
    setError("");
    try {
      setProgress("Setting up your invitation…");
      const site = await sitesApi.create({ templateKey: draft.templateKey, title: draft.content.hero.title.trim() || undefined });

      const ids = localPhotoIds(draft.content);
      const uploaded: Record<string, string> = {};
      for (const [index, id] of ids.entries()) {
        setProgress(`Uploading your photos — ${index + 1} of ${ids.length}`);
        const file = await loadPhoto(id);
        if (!file) continue;
        try {
          uploaded[id] = (await sitesApi.uploadMedia(site.id, file)).id;
        } catch (e) {
          toast.error(`One photo could not be uploaded: ${errorMessage(e)}`);
        }
      }

      setProgress("Adding your details…");
      try {
        await sitesApi.update(site.id, { content: swapPhotoIds(cleanContent(draft.content), uploaded) });
      } catch (e) {
        toast.error(`Your invitation is saved, but some details need a look: ${errorMessage(e)}`);
      }

      clearDraft();
      await clearPhotos();
      router.replace(`/dashboard/sites/${site.id}?welcome=1`);
    } catch (e) {
      setPhase("form");
      setError(errorMessage(e));
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") {
        await login(email.trim(), password);
        await finish();
      } else if (phase === "form") {
        if (!agreed) {
          setConsentMissing(true);
          return;
        }
        await accountApi.startSignup({ email: email.trim(), name: name.trim() || undefined, password });
        setPhase("code");
      } else {
        adopt(await accountApi.verifySignup({ email: email.trim(), code: code.trim() }));
        if (agreed) recordAcceptance({ documents: ["TERMS", "PRIVACY"], context: "SIGNUP" });
        await finish();
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const design = catalogEntry(draft.templateKey)?.meta.name;

  if (phase === "saving") {
    return (
      <div className="flex flex-col items-start gap-4" role="status" aria-live="polite">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-[#e2d2bf] border-t-(--st-marigold-ink)" aria-hidden="true" />
        <p className="text-lg font-semibold">{progress}</p>
        <p className="st-muted">This takes a few seconds.</p>
      </div>
    );
  }

  if (!ready) return <p className="st-muted">One moment…</p>;

  if (user) {
    return (
      <div className="flex flex-col gap-5">
        <p className="st-muted">
          Signed in as <span className="font-semibold text-(--st-ink)">{user.email}</span>. We’ll save{" "}
          <span className="font-semibold text-(--st-ink)">{draft.content.hero.title || "your invitation"}</span>
          {design ? ` in ${design}` : ""} to your account. You can keep editing everything, then publish when you’re ready.
        </p>
        {error ? <p className="st-error">{error}</p> : null}
        <button type="button" className="st-btn self-start" onClick={() => void finish()}>
          Save my invitation
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="st-muted">
        Create a free account to keep it, add more details and share it. You only pay once you’re happy and want everyone to see it.
      </p>

      {phase === "form" ? (
        <div className="flex rounded-full bg-(--st-ivory-deep) p-1" role="tablist" aria-label="Account">
          {(["signup", "login"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => (setMode(m), setError(""))}
              className="min-h-11 flex-1 rounded-full text-sm font-semibold transition-colors duration-150"
              style={mode === m ? { background: "#fffaf2", boxShadow: "0 1px 3px rgb(43 24 48 / 0.15)" } : { color: "var(--st-ink-soft)" }}
            >
              {m === "signup" ? "New here" : "I have an account"}
            </button>
          ))}
        </div>
      ) : null}

      <form className="flex flex-col gap-4" onSubmit={(e) => void submit(e)}>
        {phase === "code" ? (
          <>
            <p className="st-muted">
              We’ve sent a 6-digit code to <span className="font-semibold text-(--st-ink)">{email}</span>.
            </p>
            <TextInput label="Code" value={code} onChange={setCode} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus />
          </>
        ) : (
          <>
            {mode === "signup" ? <TextInput label="Your name" value={name} onChange={setName} autoComplete="name" maxLength={80} /> : null}
            <TextInput label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
            <TextInput
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              hint={mode === "signup" ? "At least 8 characters." : undefined}
            />
            {mode === "signup" ? (
              <ConsentCheckbox
                kind="signup"
                checked={agreed}
                invalid={consentMissing && !agreed}
                onChange={(value) => {
                  setAgreed(value);
                  if (value) setConsentMissing(false);
                }}
              />
            ) : null}
          </>
        )}
        {error ? <p className="st-error">{error}</p> : null}
        <button type="submit" className="st-btn" disabled={busy}>
          {busy ? "One moment…" : phase === "code" ? "Verify and save" : mode === "signup" ? "Create account and save" : "Sign in and save"}
        </button>
        {phase === "code" ? (
          <button type="button" className="st-quiet self-start" onClick={() => setPhase("form")}>
            Use a different email
          </button>
        ) : null}
      </form>

      {google && phase === "form" ? (
        <>
          <div className="flex items-center gap-3 text-sm text-(--st-ink-soft)" aria-hidden="true">
            <span className="h-px flex-1 bg-[#e2d2bf]" /> or <span className="h-px flex-1 bg-[#e2d2bf]" />
          </div>
          <button
            type="button"
            className="st-ghost"
            onClick={() => {
              // A new account through Google needs the same agreement as one by email.
              if (mode === "signup") {
                if (!agreed) {
                  setConsentMissing(true);
                  return;
                }
                rememberSignupConsent();
              }
              googleAuth.start({ next: "/create?step=save" });
            }}
          >
            Continue with Google
          </button>
        </>
      ) : null}
    </div>
  );
}
