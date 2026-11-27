"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthShell, Divider, GoogleButton, errorMessage } from "@/components/auth-shell";
import { useSessionStore } from "@/store/session-store";

/** Sign in — email + password, or Google. Placeholder UI. */
export default function LoginPage() {
  const router = useRouter();
  const login = useSessionStore((state) => state.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      router.replace("/dashboard");
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Sign in">
      <GoogleButton next="/dashboard" />
      <Divider />
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="field" type="email" placeholder="Email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="field" type="password" placeholder="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className="text-brand">
          Forgot password?
        </Link>
        <Link href="/signup" className="text-brand">
          Create an account
        </Link>
      </div>
    </AuthShell>
  );
}
