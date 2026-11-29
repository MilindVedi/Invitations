"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { googleAuth } from "@/lib/api/auth";
import { consumeSignupConsent, recordAcceptance } from "@/lib/api/legal";
import { useSessionStore } from "@/store/session-store";

/**
 * Where Google sign-in lands. The API sends a single-use code, never tokens,
 * and this page trades it over POST (as in JSMF main-web).
 */
function CallbackHandler() {
  const router = useRouter();
  const params = useSearchParams();
  const adopt = useSessionStore((state) => state.adopt);
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  // Single-use code; React Strict Mode would otherwise exchange it twice.
  const exchanged = useRef(false);

  const code = params.get("code");
  const linkError = params.get("error") ?? (code ? null : "This sign-in link is missing its code.");
  const error = linkError ?? exchangeError;

  useEffect(() => {
    if (!code || linkError || exchanged.current) return;
    exchanged.current = true;
    googleAuth
      .exchange(code)
      .then((session) => {
        adopt(session);
        if (consumeSignupConsent()) recordAcceptance({ documents: ["TERMS", "PRIVACY"], context: "SIGNUP" });
        router.replace(googleAuth.consumeNext() ?? "/dashboard");
      })
      .catch((caught: unknown) => setExchangeError(caught instanceof Error ? caught.message : "Could not complete sign-in."));
  }, [code, linkError, adopt, router]);

  if (error) {
    return (
      <div className="text-center">
        <h1 className="text-xl font-semibold">Sign-in failed</h1>
        <p className="mt-2 text-sm text-gray-600">{error}</p>
        <Link href="/login" className="btn mt-6">
          Back to sign in
        </Link>
      </div>
    );
  }
  return <p className="text-sm text-gray-600">Finishing sign-in…</p>;
}

export default function AuthCallbackPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <Suspense fallback={<p className="text-sm text-gray-600">Finishing sign-in…</p>}>
        <CallbackHandler />
      </Suspense>
    </main>
  );
}
