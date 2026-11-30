"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LegalGate } from "@/components/legal/legal-gate";
import { useSessionStore } from "@/store/session-store";

/** Restores the session from the stored refresh token; sends signed-out visitors to /login. */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, ready, restore } = useSessionStore();

  useEffect(() => {
    void restore();
  }, [restore]);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) return <p className="p-8 text-sm text-gray-500">Loading…</p>;
  return (
    <>
      {children}
      {/* Asks for the Terms / Privacy only once an admin has made acceptance mandatory. */}
      <LegalGate />
    </>
  );
}
