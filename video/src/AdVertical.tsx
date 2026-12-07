import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, display, easeInOut, easeOut, text } from "./brand";

/**
 * WelcomeMe — 18 s vertical ad (1080×1920, 30 fps).
 *
 *   0–3 s    Hook: Jharokha's velvet envelope opens full-bleed.
 *   ~2.8 s   The one transition: as the card rises, the camera pulls back and the envelope becomes a website
 *            on a phone (the same footage keeps playing inside the phone).
 *   3–8 s    Reveal: Jharokha's page with falling petals, then Anguthi's rings interlocking and its countdown.
 *   8–13 s   Features: Phulkari's photographs, events with directions, and the RSVP form.
 *   13–18 s  CTA: wordmark, offer, address.
 *
 * Safe area for text: y 192–1574 (Reels/Shorts UI covers the top 10% and bottom 18%).
 */
export const AD_DURATION = 540;
const sec = (s: number) => Math.round(s * 30);

// ---------------------------------------------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------------------------------------------
const T = {
  pullStart: sec(2.75),
  pullEnd: sec(3.45),
  royalEnd: sec(4.4),
  anguthiEnd: sec(6.9),
  revealEnd: sec(8),
  galleryEnd: sec(9.2),
  eventsEnd: sec(11),
  featuresEnd: sec(13),
};

// Footage clips, recorded by scripts/record.cjs at 30 fps (390×844 CSS px at 3×).
type Shot = { file: string; from: number; to: number; trim: number; rate?: number; url: string };
const SHOTS: Shot[] = [
  { file: "royal-open", from: 0, to: T.royalEnd, trim: 0, url: "aditya-and-meera" },
  { file: "anguthi-open", from: T.royalEnd, to: T.anguthiEnd, trim: 28, rate: 1.35, url: "naina-and-arjun" },
  { file: "anguthi-countdown", from: T.anguthiEnd, to: T.revealEnd, trim: 20, rate: 1.6, url: "naina-and-arjun" },
  { file: "ph-gallery", from: T.revealEnd, to: T.galleryEnd, trim: 8, rate: 1.15, url: "harleen-weds-jaskaran" },
  { file: "ph-events", from: T.galleryEnd, to: T.eventsEnd, trim: 6, rate: 1.15, url: "harleen-weds-jaskaran" },
  { file: "ph-rsvp", from: T.eventsEnd, to: T.featuresEnd, trim: 4, rate: 1.2, url: "harleen-weds-jaskaran" },
];

// ---------------------------------------------------------------------------------------------------------------
// Device geometry (final, "phone" state). The footage area is the page viewport, 390:844.
// ---------------------------------------------------------------------------------------------------------------
const SCREEN_W = 520;
const SCREEN_H = Math.round((SCREEN_W * 844) / 390); // 1125
const BAR_H = 66;
const BEZEL = 13;
const FOOT_X = (1080 - SCREEN_W) / 2; // footage area, top-left
const FOOT_Y = 676;
// Hook state: the same footage area, full-bleed-ish, the envelope centred under the hook line.
const HOOK_W = 900;
const HOOK_K = HOOK_W / SCREEN_W;
const HOOK_X = (1080 - HOOK_W) / 2;
const HOOK_Y = 440;
const VELVET = "linear-gradient(#3a0913, #330811 55%, #24040c)";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------------------------------------------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------------------------------------------
/** One line of text: a short ease-out rise on entry, a quicker fade out. */
const Line: React.FC<{
  at: number;
  out?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ at, out, children, style }) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: easeOut });
  const exit = out === undefined ? 0 : interpolate(f, [out, out + 6], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div
      style={{
        opacity: enter * (1 - exit),
        transform: `translateY(${(1 - enter) * 34 - exit * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const headline: React.CSSProperties = {
  fontFamily: display,
  fontWeight: 500,
  fontSize: 88,
  lineHeight: 1.1,
  letterSpacing: "-0.012em",
  color: C.ivory,
  textAlign: "center",
  whiteSpace: "nowrap",
};

/** A text card in the top of the safe area, above the phone. */
const Card: React.FC<{ lines: string[]; at: number; out?: number; size?: number; top?: number; shadow?: boolean }> = ({
  lines,
  at,
  out,
  size = 88,
  top = 236,
  shadow,
}) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center" }}>
    {lines.map((l, i) => (
      <Line key={l} at={at + i * 3} out={out} style={{ ...headline, fontSize: size, textShadow: shadow ? "0 2px 24px rgba(20,4,10,.65)" : undefined }}>
        {l}
      </Line>
    ))}
  </div>
);

// ---------------------------------------------------------------------------------------------------------------
// The device: footage + browser bar + bezel, animated from full-bleed to phone.
// ---------------------------------------------------------------------------------------------------------------
const Lock: React.FC = () => (
  <svg width="17" height="21" viewBox="0 0 17 21" style={{ flex: "none" }}>
    <rect x="1" y="9" width="15" height="11" rx="2.5" fill={C.mist} />
    <path d="M4.5 9V6.2a4 4 0 0 1 8 0V9" stroke={C.mist} strokeWidth="2.2" fill="none" />
  </svg>
);

const BrowserBar: React.FC<{ slug: string; flash: number }> = ({ slug, flash }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: -BAR_H,
      width: SCREEN_W,
      height: BAR_H,
      background: "#1d1320",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "8px 14px 10px",
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        height: 44,
        width: "100%",
        borderRadius: 22,
        background: "#2f2234",
        // The flash lifts the address out of the phone: own-name addresses are the standout feature.
        transform: `translateY(${-10 * flash}px) scale(${1 + 0.3 * flash})`,
        boxShadow: `0 0 0 ${2 + flash}px rgba(247,185,94,${flash * 0.95}), 0 ${18 * flash}px ${40 * flash}px rgba(8,2,10,${0.55 * flash})`,
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "0 16px",
        fontFamily: text,
        fontSize: 21,
        letterSpacing: "-0.005em",
        color: C.ivory,
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <Lock />
      <span>
        <span style={{ fontWeight: 600 }}>{slug}</span>
        <span style={{ color: C.mist }}>.welcomeme.in</span>
      </span>
    </div>
  </div>
);

const Device: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [T.pullStart, T.pullEnd], [0, 1], { ...clamp, easing: easeInOut });
  const k = HOOK_K + (1 - HOOK_K) * p;
  const x = HOOK_X + (FOOT_X - HOOK_X) * p;
  const y = HOOK_Y + (FOOT_Y - HOOK_Y) * p;
  const chrome = interpolate(p, [0.35, 1], [0, 1], clamp);
  const edge = (1 - p) * 9; // % of soft edge while full-bleed, so the footage melts into the velvet
  const mask = `linear-gradient(to right, transparent, #000 ${edge}%, #000 ${100 - edge}%, transparent), linear-gradient(to bottom, transparent, #000 ${edge * 0.6}%)`;
  const shot = SHOTS.find((s) => f >= s.from && f < s.to) ?? SHOTS[SHOTS.length - 1];
  // The address bar flashes once right after the pull-back, then once more for the wedding site.
  const flash =
    interpolate(f, [T.pullEnd - 2, T.pullEnd + 8, T.pullEnd + 34, T.pullEnd + 44], [0, 1, 1, 0], { ...clamp, easing: easeInOut }) +
    interpolate(f, [T.revealEnd, T.revealEnd + 8, T.revealEnd + 24, T.revealEnd + 32], [0, 1, 1, 0], { ...clamp, easing: easeInOut });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: SCREEN_W,
        height: SCREEN_H,
        transform: `scale(${k})`,
        transformOrigin: "0 0",
      }}
    >
      {/* bezel */}
      <div
        style={{
          position: "absolute",
          left: -BEZEL,
          top: -BAR_H - BEZEL - 18,
          width: SCREEN_W + BEZEL * 2,
          height: SCREEN_H + BAR_H + BEZEL * 2 + 18 + 4,
          borderRadius: 70,
          background: "#140a17",
          boxShadow: `0 0 0 2px ${C.line}, 0 50px 120px rgba(8,2,10,.7), 0 0 0 1px rgba(255,255,255,.04) inset`,
          opacity: chrome,
        }}
      />
      {/* status-bar strip above the address bar */}
      <div style={{ position: "absolute", left: 0, top: -BAR_H - 18, width: SCREEN_W, height: 22, background: "#1d1320", borderRadius: "58px 58px 0 0", opacity: chrome }} />
      <div style={{ opacity: chrome }}>
        <BrowserBar slug={shot.url} flash={Math.min(1, flash)} />
      </div>
      {/* footage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: `0 0 ${58 * p}px ${58 * p}px`,
          WebkitMaskImage: p < 1 ? mask : undefined,
          maskImage: p < 1 ? mask : undefined,
          WebkitMaskComposite: "source-in",
          maskComposite: "intersect",
          background: "#000",
        }}
      >
        {SHOTS.map((s) => (
          <Sequence key={s.file} from={s.from} durationInFrames={s.to - s.from} layout="none">
            <OffthreadVideo
              src={staticFile(`footage/${s.file}.mp4`)}
              trimBefore={s.trim}
              playbackRate={s.rate ?? 1}
              muted
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            />
          </Sequence>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------------------------------------------
// Backgrounds
// ---------------------------------------------------------------------------------------------------------------
const Lamp: React.FC<{ y: number; size: number; strength?: number }> = ({ y, size, strength = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: 540 - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(closest-side, rgba(246,176,75,${0.24 * strength}), rgba(246,176,75,${0.08 * strength}) 45%, transparent 72%)`,
    }}
  />
);

// ---------------------------------------------------------------------------------------------------------------
// Scenes
// ---------------------------------------------------------------------------------------------------------------
const FEATURE_LINES: { at: number; out: number; lines: string[] }[] = [
  { at: T.revealEnd, out: T.galleryEnd - 3, lines: ["Your photographs"] },
  { at: T.galleryEnd, out: T.eventsEnd - 3, lines: ["Event details", "and directions"] },
  { at: T.eventsEnd, out: T.featuresEnd - 2, lines: ["RSVP right", "on the page"] },
];

const Story: React.FC = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [T.pullStart, T.pullEnd], [0, 1], { ...clamp, easing: easeInOut });
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Lamp y={1180} size={1500} strength={interpolate(p, [0, 1], [0, 1])} />
      <AbsoluteFill style={{ background: VELVET, opacity: 1 - p }} />
      <Device />
      {/* Hook */}
      <Card lines={["Still sending ordinary", "invitation cards?"]} at={4} out={T.pullStart - 2} size={86} top={224} shadow />
      {/* Reveal */}
      <Card lines={["Give your special day", "a website of its own."]} at={T.pullEnd - 6} out={T.revealEnd - 6} size={82} />
      {/* Features */}
      {FEATURE_LINES.map((c) => (
        <Card key={c.lines[0]} lines={c.lines} at={c.at} out={c.out} size={86} />
      ))}
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame(); // local to the CTA sequence
  const glow = interpolate(f, [0, 24], [0.4, 1], { ...clamp, easing: easeOut });
  const pillIn = interpolate(f, [52, 68], [0, 1], { ...clamp, easing: easeOut });
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Lamp y={850} size={1700} strength={glow} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Line at={0} style={{ fontFamily: display, fontWeight: 500, fontSize: 146, letterSpacing: "-0.015em", color: C.ivory, lineHeight: 1 }}>
          WelcomeMe
        </Line>
        <div style={{ height: 96 }} />
        <Line at={12} style={{ ...headline, fontSize: 104, color: C.marigoldLit }}>
          Create yours.
        </Line>
        <div style={{ height: 52 }} />
        <Line at={26} style={{ fontFamily: text, fontWeight: 500, fontSize: 56, lineHeight: 1.25, color: C.ivory, textAlign: "center" }}>
          Preview free for 2 hours.
        </Line>
        <Line at={36} style={{ fontFamily: text, fontWeight: 500, fontSize: 56, lineHeight: 1.25, color: C.ivory, textAlign: "center" }}>
          Activate when you’re ready.
        </Line>
        <div style={{ height: 76 }} />
        <div
          style={{
            opacity: pillIn,
            transform: `translateY(${(1 - pillIn) * 24}px) scale(${0.96 + pillIn * 0.04})`,
            background: C.marigold,
            color: C.night,
            fontFamily: text,
            fontWeight: 600,
            fontSize: 58,
            letterSpacing: "-0.01em",
            padding: "22px 54px 24px",
            borderRadius: 999,
            boxShadow: "0 20px 60px rgba(242,163,58,.25)",
          }}
        >
          welcomeme.in
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Voiceover (scripts/voiceover.cjs, Google Cloud TTS, public/voice/<lang>/<id>.wav). `at` is where each file
// starts. The on-screen text is the same in both cuts; only the voice differs.
//   hi: Hinglish, hi-IN-Chirp3-HD-Sulafat. Each file keeps ~0.12–0.34 s of lead-in silence; every line sits inside
//       its section, and the cta speech ends at about 17.9 s.
//   en: English, en-IN-Chirp3-HD-Sulafat at 1.1×, silence trimmed. One continuous read: each line follows the last
//       after a breath (about 0.3 s) and starts just before its scene cuts in, so the voice leads the picture.
export type AdLang = "hi" | "en";
const VOICE: Record<AdLang, { id: string; at: number }[]> = {
  hi: [
    { id: "hook", at: sec(0.15) },
    { id: "reveal", at: sec(3.5) },
    { id: "features", at: sec(8) },
    { id: "cta", at: sec(13.05) },
  ],
  en: [
    { id: "hook", at: sec(0.2) },
    { id: "reveal", at: sec(2.45) },
    { id: "features", at: sec(7.6) },
    { id: "cta", at: sec(12.3) },
  ],
};

export const AdVertical: React.FC<{ lang: AdLang }> = ({ lang }) => (
  <AbsoluteFill style={{ background: C.night }}>
    {VOICE[lang].map((v) => (
      <Sequence key={v.id} from={v.at} layout="none">
        <Audio src={staticFile(`voice/${lang}/${v.id}.wav`)} />
      </Sequence>
    ))}
    <Sequence durationInFrames={T.featuresEnd}>
      <Story />
    </Sequence>
    <Sequence from={T.featuresEnd}>
      <Cta />
    </Sequence>
  </AbsoluteFill>
);
