"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, Divider, GoogleButton, errorMessage } from "@/components/auth-shell";
import { ConsentNotice } from "@/components/legal/consent-notice";
import { accountApi } from "@/lib/api/auth";
import { useSessionStore } from "@/store/session-store";

/**
 * Email signup in two steps, as in JSMF: details → a 6-digit code emailed to
 * the address → account created and signed in. Nothing is created until the
 * code comes back. A line says that signing up agrees to the Terms and the
 * Privacy Policy, as in JSMF — no box to tick, nothing recorded (see
 * ConsentNotice). Placeholder UI.
 */
export default function SignupPage() {
  const router = useRouter();
  const adopt = useSessionStore((state) => state.adopt);
  const [step, setStep] = useState<"details" | "code">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title={step === "details" ? "Create your account" : "Check your email"}>
      {step === "details" ? (
        <>
          <GoogleButton next="/dashboard" />
          <Divider />
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                await accountApi.startSignup({ name: name || undefined, email, password });
                setStep("code");
              });
            }}
          >
            <input className="field" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="field" type="email" placeholder="Email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="field" type="password" placeholder="Password (8+ characters)" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <ConsentNotice kind="signup" tone="day" />
            <button className="btn" disabled={busy}>
              {busy ? "Sending code…" : "Continue"}
            </button>
          </form>
          <p className="text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-brand">
              Sign in
            </Link>
          </p>
        </>
      ) : (
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              adopt(await accountApi.verifySignup({ email, code }));
              router.replace("/dashboard");
            });
          }}
        >
          <p className="text-sm text-gray-600">We sent a 6-digit code to {email}.</p>
          <input className="field tracking-[0.5em]" inputMode="numeric" maxLength={6} placeholder="000000" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn" disabled={busy || code.length !== 6}>
            {busy ? "Verifying…" : "Create account"}
          </button>
          <button type="button" className="text-sm text-brand" onClick={() => setStep("details")}>
            Use a different email
          </button>
        </form>
      )}
    </AuthShell>
  );
}
