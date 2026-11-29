# Kolam — design notes

Template key `wedding-kolam`. A South Indian temple-town wedding (Kumbakonam, Madurai, Mylapore).

## Concept

**The guest arrives at the wedding house at dawn.** On the threshold someone has just drawn a kolam in rice
flour; over the door hangs a thoranam of mango leaves; inside, everything is Kanjeevaram silk.

The page is walked in that order, and each part borrows one material:

- **Threshold (hero)** — the polished oxide floor before sunrise. Rice-flour white is the only colour on it.
- **Thoranam** — the doorway: a rope of mango leaves marks the step from outside to inside.
- **Silk body** — the rest of the page *is* the saree: a single body colour (the pattu), the contrasting
  **korvai** border woven down both edges with temple-tower teeth (koyil karai) and zari lines, and sparse
  zari pulli buttas on the body.
- **Pallu** — the saree ends in its pallu: the reply form, "with best compliments from" (names only, in the
  contacts' lead-and-display voice), contacts and goodbye sit on the border colour,
  opened by bands of zari stripes (rettai pettu), the way a pallu begins.

Jasmine strings (malli, with a few orange kanakambaram) are the dividers; a brass kuthuvilakku is the one
solid object (countdown, and the cover window when there is no photograph).

## The one bold thing

**The kolam draws itself.** First the pulli (dots) are placed, row by row, by a hand. Then ONE continuous
line pours around them — real sikku-kolam geometry, generated as a mirror curve (kolam.ts): a single closed
loop that circles every dot, crossing only at the midpoints between dots. The dot grid is shaped like a
temple gateway: a three-tier gopuram on top of a two-dot-wide frame. When the loop closes on itself the
flour settles, and the photograph blooms inside the gateway, then the names arrive.

Afterwards nothing moves on its own: silk-border edges, jasmine dividers, still sections.

Tapping the kolam while it draws finishes it. Reduced motion: the kolam is simply there, drawn.

## Tokens (Kanjeevaram palette)

| Token | Hex | Role |
| --- | --- | --- |
| floor | `#2A0A10` | threshold floor before dawn |
| flour | `#F7F0E3` | the kolam (rice flour) |
| silk | `#7A1426` | arakku (lac) red body — the page ground |
| silk-deep | `#560C1A` | shadow, pressed fields |
| thread | `#FBF1E2` | text on silk |
| zari | `#E8B95A` | mustard-gold zari: motifs, accents, primary button |
| korvai | `#1E5A36` | parrot/bottle-green border; the pallu ground |

Palettes (content.theme.palette): `kanjeevaram` (arakku red + green korvai + mustard zari), `peacock`
(peacock blue + magenta korvai), `kasavu` (Kerala kora off-white + gold kasavu border; the only light body —
text turns dark brown, the threshold becomes a red-oxide floor).

All text/ground pairs are ≥ 4.5:1 (checked for each palette in config.ts comments).

**Type** — Arima (display; Latin, Tamil and Malayalam, rounded calligraphic terminals that sit well next to
Tamil script) for names, headings and numerals; Hind Madurai (text; Latin + Tamil) for everything read.
Scale: major third (1.25) from a 17px base — 17 / 21 / 26.5 / 33 / 41.5 / 52, names `clamp(2.9rem, 13vw, 4.6rem)`.
No caps labels; sentence case; weight carries hierarchy (Arima 300 for large quiet lines, 600 for names).

## Layout

One centred axis, ~34rem max. Ceremonial lines centred; event details and the story left-aligned, because
times and addresses are scanned. The korvai bands run down the page edges on phones (12px) and get wider on
desktop (with mango buttas), where the silk fills the window like a saree laid out flat.

```
 floor ── ஸ்ரீ ராம ஜெயம் ──────────────
          ·  ·          tier 1
        · ╳╳╳╳ ·        tier 2 (gopuram)
      · ╳╳╳╳╳╳╳╳ ·      tier 3
    ╳╳╳╳╳╳╳╳╳╳╳╳╳╳╳     frame, 2 dots deep
    ╳╳ ┌────────┐ ╳╳
    ╳╳ │ photo  │ ╳╳    ← blooms when the loop closes
    ╳╳ └────────┘ ╳╳
    ╳╳╳╳╳╳╳╳╳╳╳╳╳╳╳
        Aravind & Meenakshi / are getting married / muhurtham line
 ─ thoranam (mango leaves) ─────────────
 ▌silk  families: son of … / daughter of …          ▐
 ▌      message, ~ jasmine ~, lamp + countdown       ▐  korvai edges
 ▌      celebrations (muhurtham featured)            ▐
 ▌      story (pulli markers), gallery strip         ▐
 ═ pallu: zari stripe bands ════════════
   reply form, compliments, contacts, small closing kolam, made-with
```

## Pass 1 → review → pass 2 (rejected defaults)

- *Pass 1 had the kolam as a decorative medallion above the names.* That is ornament, not structure →
  the kolam is the **frame** of the hero, in the shape of a temple gateway, and the photograph lives inside it.
- *Red and gold everywhere* is the stock "Indian wedding" palette → kept the arakku red because it is the
  koorai/Kanjeevaram colour, but gold is only zari (thin lines, teeth, dots), the border is green, the light
  is rice-flour white, and the pallu changes the ground to the border colour.
- *Ivory card on a coloured backdrop* (Jharokha's grammar) → no card at all: the page is the silk.
- *Four boxed countdown tiles* → one lamp and an unboxed sentence of numerals.
- *Identical rounded event cards* → each event is a silk swatch with a woven korvai edge; the muhurtham, if
  there is one, is set apart with its time window large.
- *Photo grid* → a horizontal strip with native scroll-snap, pulli dots as the position marker.
- *Fade-up on every section* → none. The only motion after the intro answers the guest (RSVP choice loops
  draw around their dot, the thank-you).
- *Script font for names, gold gradient text, mandala clip-art* → none of them.

## Motion

- Easing: out `cubic-bezier(0.23, 1, 0.32, 1)`; on-screen movement `cubic-bezier(0.77, 0, 0.175, 1)`;
  the pour itself uses a gentle in-out so the hand starts and settles, never ease-in.
- Timeline: invocation 0.2s → dots 0.35–1.25s → line 1.2–5.0s → loop closes, flour settles → window blooms
  (clip-path) → names (opacity, blur, 10px rise).
- The line is two strokes (a faint wide "dust" stroke and a solid core) under a static speckle mask, so it
  reads as poured powder; a soft head marks the fingertip and is the only moving thing.
- Only opacity / transform / clip-path / filter and the stroke dash are animated.
- MotionConfig reducedMotion="user" + a `prefers-reduced-motion` block: nothing draws, everything is present.
- No JS: `<noscript>` shows the finished kolam and hero. If scripts fail, a CSS fallback reveals it at 6s.

## Notes

- The line is drawn with dashes in real units measured in the browser (getTotalLength), not with
  `pathLength="1"`: Chrome's scaled dashes on this long path left the first stretch visible before the pour.
- Long names step down in size from the longest word (container query units) rather than breaking mid-word.

- The kolam is computed (kolam.ts), not traced from a picture: a mirror curve on the gateway-shaped dot grid,
  with four symmetric "perpendicular" mirrors on the gopuram tiers — the smallest left-right-symmetric set
  that joins the three loops the bare grid makes into one.
- Families: when hosts are a bride and a groom plus their parents (roles mentioning bride/groom), the template
  writes them the Tamil-invitation way — "Aravind, son of …" / "Meenakshi, daughter of …"; any other mix of
  hosts is listed plainly.
- The invocation gets `lang="ta"` / `lang="ml"` when written in Tamil / Malayalam script.
