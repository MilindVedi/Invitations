"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/report-client-error";

/**
 * The last resort: an error in the root layout itself. It replaces the whole
 * document, so it brings its own html and body and cannot rely on the app's
 * styles or components.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    reportClientError(error, "global");
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif" }}>
        <main
          style={{
            minHeight: "100dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: 24,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 24, margin: 0 }}>Something went wrong</h1>
          <p style={{ maxWidth: 420, color: "#4b5563", margin: 0 }}>
            We hit an unexpected problem. Please try again, and contact us if it keeps happening.
          </p>
          {error.digest ? <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>Reference: {error.digest}</p> : null}
          <button
            type="button"
            onClick={() => retry()}
            style={{ background: "#be185d", color: "#fff", border: 0, borderRadius: 999, padding: "8px 20px", fontWeight: 600 }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
