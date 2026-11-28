"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ViewableSite } from "@/templates/kit/types";
import { LIVE_SOURCE, STUDIO_SOURCE, type LiveMessage, type StudioMessage } from "./live/protocol";

const SCREEN_W = 390;
const SCREEN_H = 844;
const BEZEL = 11; // px at scale 1 (matches .st-phone padding)

/** Scales a 390×844 screen to fit the box it is given. */
function useFitScale(box: React.RefObject<HTMLDivElement | null>, max = 1) {
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      const s = Math.min(width / (SCREEN_W + BEZEL * 2), height > 0 ? height / (SCREEN_H + BEZEL * 2) : Infinity, max);
      setScale(Math.max(0.2, s));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [box, max]);
  return scale;
}

function Phone({ scale, children, label }: { scale: number; children: React.ReactNode; label?: string }) {
  return (
    <div className="st-phone" style={{ padding: BEZEL * scale, borderRadius: 50 * scale }} aria-label={label}>
      <div className="st-phone-screen" style={{ width: SCREEN_W * scale, height: SCREEN_H * scale, borderRadius: 40 * scale }}>
        {children}
      </div>
    </div>
  );
}

/**
 * The live invitation: the real template in an iframe, fed the owner's
 * content over postMessage on every change. `replay` (a counter) reloads it
 * from the start so the opening animation plays again; `skipIntro` shows it
 * already open, for editing. `bare` drops the phone and fills the box (used
 * on phones, where a phone inside a phone only wastes space).
 */
export function LiveFrame({
  site,
  replay = 0,
  maxScale = 1,
  skipIntro = false,
  bare = false,
}: {
  site: ViewableSite;
  replay?: number;
  maxScale?: number;
  skipIntro?: boolean;
  bare?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const scale = useFitScale(box, maxScale);

  // Each replay gets its own slug, so the template's "already opened" memory starts fresh.
  const live: ViewableSite = replay ? { ...site, slug: `${site.slug}-${replay}` } : site;
  const latest = useRef({ site: live, skipIntro });
  const frameKey = `${site.templateKey}-${replay}-${skipIntro ? "open" : "intro"}`;

  useEffect(() => {
    latest.current = { site: live, skipIntro };
    if (ready.current) post(frame.current, live, skipIntro);
  });

  useEffect(() => {
    ready.current = false;
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const data = event.data as LiveMessage | undefined;
      if (data?.source === LIVE_SOURCE && data.type === "ready") {
        ready.current = true;
        post(frame.current, latest.current.site, latest.current.skipIntro);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [frameKey]);

  const iframe = (style: React.CSSProperties) => (
    <iframe key={frameKey} ref={frame} title="Your invitation, live" src={`/templates/${site.templateKey}/live?wait=1`} style={style} />
  );

  if (bare) {
    return (
      <div ref={box} className="h-full w-full overflow-hidden rounded-2xl bg-white">
        {iframe({ width: "100%", height: "100%", border: 0, display: "block" })}
      </div>
    );
  }

  return (
    <div ref={box} className="flex h-full w-full items-center justify-center">
      {scale > 0 && (
        <Phone scale={scale} label="Live preview of your invitation">
          {iframe({ transform: `scale(${scale})` })}
        </Phone>
      )}
    </div>
  );
}

function post(frame: HTMLIFrameElement | null, site: ViewableSite, skipIntro: boolean) {
  const message: StudioMessage = { source: STUDIO_SOURCE, type: "site", site, skipIntro };
  frame?.contentWindow?.postMessage(message, window.location.origin);
}

/**
 * A template's sample, live but untouchable — for the template picker. Loads
 * only once scrolled near, so a page of templates doesn't boot every design at once.
 */
export function SampleFrame({ templateKey, maxScale = 0.5 }: { templateKey: string; maxScale?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const scale = useFitScale(box, maxScale);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "300px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="flex h-full w-full items-center justify-center">
      {scale > 0 && (
        <Phone scale={scale}>
          {near && (
            <iframe
              title=""
              aria-hidden="true"
              tabIndex={-1}
              src={`/templates/${templateKey}/preview?still=1`}
              style={{ transform: `scale(${scale})`, pointerEvents: "none" }}
            />
          )}
        </Phone>
      )}
    </div>
  );
}
