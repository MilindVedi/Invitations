"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/report-client-error";

/**
 * The fallback for an error thrown while rendering any page below the root
 * layout. Reports it (see lib/report-client-error.ts) and offers a retry. The
 * digest is shown so a visitor can quote it to support; it identifies the
 * server log line without revealing anything.
 */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    reportClientError(error, "page");
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-gray-600">We hit an unexpected problem. Please try again, and contact us if it keeps happening.</p>
      {error.digest ? <p className="text-xs text-gray-400">Reference: {error.digest}</p> : null}
      <button type="button" onClick={() => retry()} className="rounded-full bg-brand px-5 py-2 font-semibold text-white">
        Try again
      </button>
    </main>
  );
}
