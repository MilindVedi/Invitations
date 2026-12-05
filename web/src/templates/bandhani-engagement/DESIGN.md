# Bandhani — design notes

Template key `engagement-bandhani`. A bright, festive engagement invitation for Gujarati and Marwari families
(sagai, gol dhana, chunri vidhi). Class prefix `bd-`.

## Concept

**The invitation is a bandhani chunri being dyed.** Bandhani is tie-dye: before each dye bath, tiny pinches of
cloth are tied tight with thread, so wherever the cloth was tied stays pale. Two rounds of tying give the
classic two-colour look. Dots tied before the first (light) bath stay white. Dots tied after it keep the
first colour once the last (dark) bath floods everything else. Each dot keeps a little speck of colour at its
tip, where the pinched cloth touched the dye. The template uses only that: dyed ground and tied dots. No
arches, envelopes, florals or line work. That sets it apart from Jharokha (velvet envelope, palace windows)
and Mehendi (henna line drawing).

## The one bold thing: the dye bath

1. *Closed.* White mulmul. Every place that will become a dot is a small tied knot: a puckered bump drawn as a
   radial gradient (light top left, shadow at the edge). You can just make out the medallion and the border
   in the knots. The invocation sits in a small undyed pill. In the centre is one control: a drop of dye
   labelled "Open" (`data-wm-open`, aria-label "Open the invitation").
2. *Dyeing* (about 3s). The drop soaks in. The first dye (turmeric, saffron or red) floods out from the
   centre. The last dye follows about 450ms behind it, led by a darker wet front. Each bath is a layer
   revealed by a growing `clip-path: polygon()`. The polygon has 72 points, and its radius varies with
   angle (three slow lobes) so the stain spreads unevenly, as dye does in cloth. Start and end polygons
   have the same point count, so the browser interpolates between them. The edge starts inside the undyed
   centre, measured in `--bd-med`, and ends past every corner, measured in `vmax`. **The dots never move.**
   Hundreds of static SVG circles are drawn once in `<defs>` and reused with `<use>`. Only one clip per
   layer animates.
3. *Open.* The clips are removed and the lower layers are hidden, so only the final cloth is painted. The
   couple's names surface in the undyed centre (the big round resist, where the cloth was bound off whole).
   The subtitle follows, then the date and place in a second undyed pill.

The page below the hero is still: the dyed ground, cream type and small tied-dot punctuation. Nothing fades
up as you scroll.

## The pattern (pattern.ts)

All procedural and seeded from the slug (`kit/random`), so server and client draw the same dots and every
invitation is tied a little differently:

- **Medallion (chandrakala)** in a −500…500 box: a fine white outer ring, a ring of big first-dye bindis
  with white dots between them, 20 scallops (shallow arcs of white dots facing the centre, a bindi in each),
  then a tight rim of tiny dots around the resist (r = 388).
- **Field:** a 92px repeat of 2 × 2 cells. Each cell has a four-dot tikki with a first-dye heart, a single
  first-dye dot and two white specks, each jittered on its own so the repeat is hard to spot.
- **Border:** a 30 × 46 band (white beads, big first-dye dots, white beads) along the top and bottom. It
  also runs down the sides at 640px and wider, where the medallion leaves room.
- Jitter of position and size (±14%) gives the hand-tied irregularity.

## Tokens

| Token | Laal-peela | Rani-kesari | Hara-laal | Role |
| --- | --- | --- | --- | --- |
| cloth | `#FFF7E6` | `#FFF5EC` | `#FFF8E8` | undyed cloth, white dots, resist pills |
| clothShade | `#E3D3B4` | `#E8CFC3` | `#DCD6B6` | knot shadow |
| dye | `#B8141F` | `#B0125A` | `#1E6B2E` | last bath; ground of the whole page |
| dyeDeep | `#8E0E17` | `#850C43` | `#14501F` | countdown band, button text |
| dyeWet | `#760A12` | `#6C0836` | `#0F3F18` | wet front of the flood |
| first | `#F4B400` | `#FF9A1F` | `#E8352B` | first bath: bindis, tikki hearts |
| ink / inkSoft | `#6E0B13` / `#85463A` | `#5E0A2F` / `#80455C` | `#174A22` / `#4D6650` | text on cloth (names) |
| paper / paperSoft | `#FFF3DD` / `#F9D3C4` | `#FFF0E6` / `#F9CFDF` | `#FFF6E0` / `#D5EAC6` | text on dye |
| accent | `#FFD35C` | `#FFD08A` | `#FFD45E` | small "yellow" text on dye |

Contrast (WCAG): paper on dye ≥ 6.0, paperSoft on dye ≥ 4.8, accent on dye ≥ 4.5, ink on cloth ≥ 9.7,
inkSoft on cloth ≥ 5.9. The `first` colour is used only for dots, never for text.

Type: **Rasa** (display; Latin + Gujarati, 500–700 with italic) for names, headings, numerals and the italic
"&". **Hind Vadodara** (text; Latin + Gujarati). Both set Gujarati natively: the closing પધારો ("padharo",
welcome in Gujarati and Marwari alike), the thank-you આભાર, and any Gujarati invocation.

Names are sized to fit the undyed centre. The available width is `--bd-med × 0.6`, divided by the longest
word's length, so "Venkataraghavan & Bhuvaneshwari" fits at 390px. One line per name, with a dye-coloured
italic "&" between.

## Motion

- Floods: first 2300ms, last 2500ms after a 450ms gap, `cubic-bezier(0.36, 0.42, 0.3, 1)` (soaks quickly,
  then creeps). Names at 1.9s, subtitle 2.45s, date pill 2.75s: opacity + 6px rise. Settled at 4.3s.
- The drop scales up and fades as it soaks in. Buttons scale to 0.97 on press. RSVP choices turn from an
  empty ring into a tied dot (pale, with a dye speck).
- Reduced motion: `<MotionConfig reducedMotion="user">` for the RSVP swap. In CSS the stain does not
  spread: the clips are dropped and the two dye layers cross-fade in place. There is no wet front, and the
  words appear without rising. The markup is the same either way.
- `skipIntro` (and pages with the hero hidden) start at stage "open". A guest who scrolls past the closed
  cloth opens it automatically. `<noscript>` shows the dyed state.

## Rejected defaults

- **A chunri drawn as a dupatta shape or a draped fabric photo.** The cloth fills the screen instead. You
  are looking at it flat, as it sits in the dyer's tub.
- **Animating the dots (scaling in, popping on).** That means hundreds of animated nodes and reads as
  confetti. Dots in real bandhani never move; the dye does. So only the clip moves.
- **A circular `clip-path: circle()` reveal.** Too clean and mechanical. A lobed polygon reads as a stain.
- **Gold foil, mandala line art, arches.** These belong to the other engagement templates, and bandhani is
  cotton and colour, not metal.
- **Cream page with red accents.** The whole page stays dyed. The invitation *is* the chunri, and the undyed
  parts (names, date, invocation) are resist shapes.
- **Text over the dotted field.** Words outside the medallion sit in small undyed pills edged with a row of
  round white dots, so they read cleanly and still look tied off. The dots are an SVG outline (`TagEdge`) with
  zero-length round-capped dashes, because a CSS `dotted` border draws squares in Chrome.
