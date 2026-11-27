"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, errorMessage } from "@/components/auth-shell";
import { accountApi } from "@/lib/api/auth";
import { useSessionStore } from "@/store/session-store";

/**
 * Password reset (also how a Google-only account sets its first password):
 * email → 6-digit code → new password → signed in. Placeholder UI.
 */
export default function ForgotPasswordPage() {
  const router = useRouter();
  const adopt = useSessionStore((state) => state.adopt);
  const [step, setStep] = useState<"email" | "code" | "password">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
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
    <AuthShell title="Reset your password">
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void run(async () => {
            if (step === "email") {
              await accountApi.forgotPassword({ email });
              setStep("code");
            } else if (step === "code") {
              await accountApi.verifyResetCode({ email, code });
              setStep("password");
            } else {
              adopt(await accountApi.resetPassword({ email, code, password }));
              router.replace("/dashboard");
            }
          });
        }}
      >
        {step === "email" && (
          <input className="field" type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        )}
        {step === "code" && (
          <>
            <p className="text-sm text-gray-600">If {email} has an account, we sent it a 6-digit code.</p>
            <input className="field tracking-[0.5em]" inputMode="numeric" maxLength={6} placeholder="000000" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          </>
        )}
        {step === "password" && (
          <input className="field" type="password" placeholder="New password (8+ characters)" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? "Please wait…" : step === "email" ? "Send code" : step === "code" ? "Verify code" : "Set password and sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
