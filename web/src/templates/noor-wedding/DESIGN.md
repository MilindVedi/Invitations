# Noor — design notes

Template key `wedding-noor`, occasion WEDDING. A Muslim wedding: nikah, mehndi, walima, whatever events the
owner enters. *Noor* is light: lamplight, and the light of a crescent night.

## Concept

**A night sky, a slim crescent, and girih tilework in gold leaf.** The guest arrives to a dark sky with a few
pinpoint stars and a single gold eight-point star at the centre. **They tap the star, and the tiling assembles
itself from it.** The star turns 45° (a quarter of its own symmetry) and settles as the seed of the
pattern. Lines then draw outward ring by ring into a star-and-cross (khatam) tessellation that fills the hero
and is closed by a double gold rule. As it spreads, lamplight rises in the middle and pushes the pattern back,
and the crescent, the owner's invocation (if any), the names, the date and the place come out of the light.

After that the page is still: a calm night ground, chamfered (octagon-cornered) panels outlined in leaf, small
stars as markers. One row of the same tiling closes the page.

## Respectful content rules (do not break)

- No Quranic verse, scripture or religious calligraphy is ever hardcoded. The only religious text is what the
  owner types: `hero.invocation` sits as a small line above the names. When it is in Arabic script it is set
  right to left in Amiri (`model.invocationRtl`).
- No Arabic script used as decoration or fake text. No human or animal figures. The ornaments are lines only:
  stars, squares, the crescent.
- The template's own copy stays neutral ("With the duas and blessings of our families").

## The one bold thing

1. Dark sky, faint stars, one gold star with a breathing glow, "Tap the star to open". The star is the
   `<button data-wm-open>`.
2. Tap: the star turns and shrinks onto the field's centre star (620 ms, ease-in-out) and fades.
3. The girih draws itself: each tile is an SVG path with `pathLength=1`, dash-drawn with a delay of
   `--nr-t0 + ring × --nr-ring-ms` (ring = distance in cells from the centre). Star glaze fills after the line.
4. From about 0.75 s, the lamplight (`.nr-noor`, two radial gradients) grows and covers the middle of the
   pattern; the words come into focus from a blur at staggered moments (`--w`); the frame fades in last.
5. At 2.9 s the page unlocks. A second tap shows everything at once.

All of this is CSS keyed off `data-nr-stage` (`closed` → `assembling` → `open`); `gate.tsx` only keeps time,
locks scrolling and makes the page inert until it opens. `skipIntro` (and a session that already opened it)
renders `open` straight away. Reduced motion: no line drawing, no movement: the tiling, light and words fade.

## Plan, pass one

- Colour: emerald night `#0B2925`, gold leaf `#D9B464`, glaze `#1E5A4D`, cream ink `#F3EAD3`, warm lamp.
- Type: Marcellus (names, headings, numerals), Amiri (text and invocation).
- Layout: centred hero over a full-bleed tiling; one centred column below.

## Review against the brief (what changed)

- *Arches and windows* are Jharokha's device. → None anywhere. Photos and panels use the octagon's cut corner,
  taken from the same eight-fold geometry as the tiling.
- *Gold-gradient text, mandala clip-art.* → Solid leaf colours, a soft lamp halo on the names only. The
  pattern is a real, constructed star-and-cross tiling (`ornaments.tsx`), not an image.
- *Near-black page with one accent.* → The night has colour (emerald, midnight blue, dusky rose) and the
  tiling has its own second colour, the glaze.
- *A line-drawing reveal* could read like Kolam's poured line. → Kolam is one continuous hand-drawn line
  round dots; Noor is many short ruled lines spreading as a wave from a centre, closed into a hard-edged
  geometric field. The lamplight then hides the middle, which Kolam never does.
- *Diya also has a tap-to-light gate.* → Here the gate is geometry (a star that seeds a pattern), and light is
  a consequence, not the thing tapped. The rest of the page has no flames or warm courtyard.
- *Countdown tiles.* → A row of numerals with small stars between them, on a band with double leaf rules.
- Names in a script face would be the cliché "wedding" choice. → Marcellus: inscriptional, like letters cut
  and gilded, which suits gold leaf; Amiri's italic carries the ampersand and the subtitle.

## Tokens

| Token | Zumurrud | Shab | Gulab | Role |
| --- | --- | --- | --- | --- |
| ground | `#0B2925` | `#0D1430` | `#4A2530` | page ground |
| ground-deep | `#061A17` | `#070B1E` | `#331820` | sky top, inputs |
| raised | `#113530` | `#141D40` | `#573040` | panels, band |
| lit | `#17403A` | `#1B2650` | `#633746` | where the lamplight falls |
| metal | `#D9B464` | `#C9D1E0` | `#E3B877` | strapwork, dates, rules |
| metal-lit | `#F2D99A` | `#EEF2F8` | `#F7DCAA` | names, numerals |
| glaze | `#1E5A4D` | `#2A3766` | `#8E5560` | inside the stars |
| ink / ink-soft | `#F3EAD3` / `#B8C9BE` | `#EEF0F6` / `#A9B2CA` | `#FBEDE6` / `#E3C2C3` | text |
| lamp | `255 206 122` | `226 222 204` | `255 200 160` | halo (rgb triplet) |

Motion: `--nr-t0` 480 ms, `--nr-ring-ms` 150 ms, `--nr-draw-ms` 760 ms (noor.css); `TIMING.openAt` 2900 ms
(config.ts). Ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`.

## Files

`meta.ts`, `demo.ts` (a Hyderabadi wedding: mehndi, nikah, walima), `config.ts` (palettes, copy, timing),
`fonts.ts`, `model.ts`, `ornaments.tsx` (tiling geometry, star, crescent, strip), `gate.tsx` (hero + gate),
`index.tsx`, `countdown.tsx`, `rsvp.tsx`, `motion-root.tsx`, `noor.css` (prefix `nr-`, `@layer components`).
