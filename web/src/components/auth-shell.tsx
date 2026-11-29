"use client";

import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { googleAuth } from "@/lib/api/auth";

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-6 py-10">
        <Link href="/" className="text-sm font-semibold uppercase tracking-widest text-brand">
          WelcomeMe
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        {children}
      </main>
      <SiteFooter tone="day" />
    </>
  );
}

/** `beforeStart` may stop the redirect (return false), e.g. until the consent box is ticked. */
export function GoogleButton({ next, beforeStart }: { next?: string; beforeStart?: () => boolean }) {
  return (
    <button
      type="button"
      className="btn-outline w-full"
      onClick={() => {
        if (beforeStart && !beforeStart()) return;
        googleAuth.start({ next });
      }}
    >
      Continue with Google
    </button>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs text-gray-400">
      <span className="h-px flex-1 bg-gray-200" />
      or
      <span className="h-px flex-1 bg-gray-200" />
    </div>
  );
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error && typeof error === "object" && "body" in error) {
    const body = (error as { body?: { issues?: string[] } }).body;
    if (body?.issues?.length) return body.issues.join(" ");
  }
  return error instanceof Error && error.message ? error.message : fallback;
}
