"use client";

import { useEffect } from "react";

/**
 * Counts one visit per browser per day (POST /api/public/sites/:slug/visits).
 * Fired from the browser rather than the server render so link-preview
 * crawlers — which fetch the page but run no script — are not counted as
 * "someone tried to view your invitation".
 */
export function VisitBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `welcomeme.visit.${slug}.${new Date().toISOString().slice(0, 10)}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {
      // Storage blocked: count anyway; the API rate-limits per address.
    }
    void fetch(`/api/public/sites/${encodeURIComponent(slug)}/visits`, { method: "POST", keepalive: true }).catch(
      () => undefined,
    );
  }, [slug]);

  return null;
}
