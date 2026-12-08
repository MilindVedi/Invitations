"use client";

import { useId } from "react";
import type { Fabric, GarmentKind } from "./config";

/**
 * The little clothes, drawn flat as they hang: cotton in the palette's colour,
 * a small block print over it, a darker piping at the neck and a running
 * stitch along every hem, and a soft fold shadow at the sides and where the
 * cloth turns over the rope. Each is drawn in its own viewBox; the width comes
 * from the line (clothesline.css), the height from the aspect ratio here.
 */

interface Shape {
  w: number;
  h: number;
  body: string;
  /** Hem and seam stitching (dashed). */
  stitches: string[];
  /** Solid piping: necklines, cuffs, ties. */
  piping: string[];
}

export const SHAPES: Record<GarmentKind, Shape> = {
  jhabla: {
    w: 200,
    h: 212,
    body: "M62 6 Q100 34 138 6 L170 12 Q188 22 197 56 L171 68 L157 58 L183 196 Q100 211 17 196 L43 58 L29 68 L3 56 Q12 22 30 12 Z",
    stitches: ["M25 186 Q100 199 175 186", "M9 46 L32 58", "M191 46 L168 58"],
    piping: ["M62 6 Q100 34 138 6", "M100 21 l-9 15", "M100 21 l9 15"],
  },
  kurta: {
    w: 200,
    h: 240,
    body: "M64 6 Q100 24 136 6 L170 12 Q190 22 197 64 L172 74 L160 62 L162 228 Q100 234 38 228 L40 62 L28 74 L3 64 Q10 22 30 12 Z",
    stitches: ["M45 219 Q100 225 155 219", "M8 54 L31 64", "M192 54 L169 64", "M47 228 L46 204", "M153 228 L154 204"],
    piping: ["M64 6 Q100 24 136 6"],
  },
  langot: {
    w: 120,
    h: 132,
    body: "M6 8 L114 8 Q110 46 60 126 Q10 46 6 8 Z",
    stitches: ["M15 17 L105 17 Q100 47 60 114 Q20 47 15 17 Z"],
    piping: ["M6 9 q-7 22 3 38", "M114 9 q7 22 -3 38"],
  },
  topi: {
    w: 110,
    h: 122,
    body: "M8 6 L102 6 L101 40 Q99 106 55 110 Q11 106 9 40 Z",
    stitches: ["M10 27 L100 27", "M16 46 Q55 52 94 46"],
    piping: ["M12 30 q-9 34 1 66", "M98 30 q9 34 -1 66"],
  },
  booties: {
    w: 130,
    h: 140,
    body: "M26 44 L56 44 L56 108 Q56 128 36 128 L14 128 Q2 128 2 116 Q2 103 26 101 Z M104 44 L74 44 L74 108 Q74 128 94 128 L116 128 Q128 128 128 116 Q128 103 104 101 Z",
    stitches: ["M8 120 Q30 123 52 120", "M122 120 Q100 123 78 120"],
    piping: ["M65 3 L41 44", "M65 3 L89 44"],
  },
};

/** Where the pegs bite, as % of the garment's width. */
export const PEGS: Record<GarmentKind | "tag", number[]> = {
  jhabla: [22, 78],
  kurta: [23, 77],
  langot: [12, 88],
  topi: [50],
  booties: [50],
  tag: [50],
};

/** height / width, for sizing a print box to the garment. */
export const ratioOf = (kind: GarmentKind) => SHAPES[kind].h / SHAPES[kind].w;

function Motif({ id, fabric }: { id: string; fabric: Fabric }) {
  switch (fabric.motif) {
    case "dots":
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.9" fill={fabric.print} />
          <circle cx="10.5" cy="10.5" r="1.9" fill={fabric.print} />
        </pattern>
      );
    case "buti":
      return (
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
          <g fill={fabric.print}>
            <circle cx="11" cy="8.2" r="1.7" />
            <circle cx="11" cy="13.8" r="1.7" />
            <circle cx="8.2" cy="11" r="1.7" />
            <circle cx="13.8" cy="11" r="1.7" />
            <circle cx="0" cy="0" r="1" />
            <circle cx="22" cy="0" r="1" />
            <circle cx="0" cy="22" r="1" />
            <circle cx="22" cy="22" r="1" />
          </g>
          <circle cx="11" cy="11" r="1" fill={fabric.trim} />
        </pattern>
      );
    case "stripe":
      return (
        <pattern id={id} width="9" height="9" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="2.2" height="9" fill={fabric.print} />
        </pattern>
      );
    default:
      return null;
  }
}

export function GarmentArt({ kind, fabric }: { kind: GarmentKind; fabric: Fabric }) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, "");
  const shape = SHAPES[kind];
  const printId = `cl-p-${uid}`;
  const shadeId = `cl-s-${uid}`;
  const foldId = `cl-f-${uid}`;

  return (
    <svg className="cl-art" viewBox={`0 0 ${shape.w} ${shape.h}`} aria-hidden="true" focusable="false">
      <defs>
        <Motif id={printId} fabric={fabric} />
        <linearGradient id={shadeId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={foldId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.09" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={shape.body} fill={fabric.fill} />
      {fabric.motif !== "plain" ? <path d={shape.body} fill={`url(#${printId})`} /> : null}
      <path d={shape.body} fill={`url(#${shadeId})`} />
      <path d={shape.body} fill={`url(#${foldId})`} />
      {kind === "kurta" ? (
        <g>
          <rect x="93" y="14" width="14" height="46" rx="2" fill={fabric.fill} stroke={fabric.trim} strokeWidth="1.6" />
          {[25, 37, 49].map((y) => (
            <circle key={y} cx="100" cy={y} r="2.6" fill={fabric.trim} />
          ))}
        </g>
      ) : null}
      {kind === "topi" ? (
        <g>
          <rect x="8" y="6" width="94" height="21" fill={fabric.trim} opacity="0.22" />
          <circle cx="55" cy="110" r="9" fill={fabric.trim} />
          <circle cx="52" cy="107" r="3" fill="#fff" opacity="0.25" />
        </g>
      ) : null}
      {kind === "booties" ? (
        <g fill={fabric.trim}>
          <rect x="26" y="44" width="30" height="11" opacity="0.9" />
          <rect x="74" y="44" width="30" height="11" opacity="0.9" />
        </g>
      ) : null}
      {kind === "langot" ? <rect x="6" y="8" width="108" height="7" fill={fabric.trim} opacity="0.85" /> : null}
      <g fill="none" stroke={fabric.trim} strokeLinecap="round" strokeLinejoin="round">
        {shape.piping.map((d) => (
          <path key={d} d={d} strokeWidth={kind === "booties" ? 1.4 : 3} />
        ))}
        {shape.stitches.map((d) => (
          <path key={d} d={d} strokeWidth="1.3" strokeDasharray="3.2 3.4" opacity="0.85" />
        ))}
      </g>
    </svg>
  );
}

/** A wooden clothes-peg with its wire spring, standing on the rope. */
export function Peg() {
  return (
    <svg className="cl-peg-art" viewBox="0 0 14 40" aria-hidden="true" focusable="false">
      <rect x="0.6" y="0.5" width="6.2" height="39" rx="2.6" fill="var(--cl-wood)" />
      <rect x="7.2" y="0.5" width="6.2" height="39" rx="2.6" fill="var(--cl-wood)" />
      <rect x="7.2" y="0.5" width="6.2" height="39" rx="2.6" fill="#000" opacity="0.1" />
      <path d="M2.2 4 L2.2 36 M11.6 6 L11.6 34" stroke="var(--cl-wood-dark)" strokeWidth="0.6" opacity="0.45" />
      <line x1="7" y1="1" x2="7" y2="39" stroke="var(--cl-wood-dark)" strokeWidth="0.9" />
      <circle cx="7" cy="17" r="3.4" fill="none" stroke="#8E979C" strokeWidth="1.4" />
      <circle cx="7" cy="17" r="1.6" fill="none" stroke="#B9C0C4" strokeWidth="0.8" />
    </svg>
  );
}
