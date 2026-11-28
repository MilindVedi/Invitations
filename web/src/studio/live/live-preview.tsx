"use client";

import { Component as ReactComponent, useEffect, useState, type ReactNode } from "react";
import type { ViewableSite } from "@/templates/kit/types";
import { renderTemplate } from "@/templates/registry";
import { LIVE_SOURCE, STUDIO_SOURCE, type StudioMessage } from "./protocol";

/**
 * The template inside the editor's preview iframe. The editor (parent page,
 * same origin) posts the site as the owner types; this re-renders the real
 * template with it — the same component guests get, in a real 390px-wide
 * viewport, isolated from the editor's own page (templates own their
 * document: scroll locks, fixed overlays, fonts).
 */
export function LivePreview({ initial, waitForParent }: { initial: ViewableSite; waitForParent: boolean }) {
  const [site, setSite] = useState<ViewableSite | null>(waitForParent ? null : initial);
  const [version, setVersion] = useState(0);
  const [skipIntro, setSkipIntro] = useState(false);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data as StudioMessage | undefined;
      if (!data || data.source !== STUDIO_SOURCE || data.type !== "site") return;
      setSite(data.site);
      setSkipIntro(Boolean(data.skipIntro));
      setVersion((v) => v + 1);
    }
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ source: LIVE_SOURCE, type: "ready" }, window.location.origin);
    // Opened on its own (not in the editor): show the sample instead of waiting forever.
    const fallback = window.setTimeout(() => setSite((current) => current ?? initial), 2500);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(fallback);
    };
  }, [initial]);

  if (!site) return null;
  return <PreviewBoundary resetKey={version}>{renderTemplate(site, { preview: true, skipIntro })}</PreviewBoundary>;
}

/** Half-typed details (a date being entered) must never blank the preview for good. */
class PreviewBoundary extends ReactComponent<{ resetKey: number; children: ReactNode }, { failedAt: number | null }> {
  state = { failedAt: null as number | null };

  static getDerivedStateFromError() {
    return { failedAt: -1 };
  }

  componentDidCatch() {
    this.setState({ failedAt: this.props.resetKey });
  }

  componentDidUpdate(prev: { resetKey: number }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failedAt !== null) this.setState({ failedAt: null });
  }

  render() {
    if (this.state.failedAt !== null) {
      return (
        <div style={{ display: "grid", placeItems: "center", minHeight: "100dvh", padding: 24, textAlign: "center", font: "15px/1.5 system-ui", color: "#5b4a5f" }}>
          The preview updates as soon as the details are complete.
        </div>
      );
    }
    return this.props.children;
  }
}
