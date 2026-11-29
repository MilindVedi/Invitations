# Toran — design notes

Template key `housewarming-toran`. Griha pravesh (housewarming) invitation. Class prefix `tr-`.

## Concept

**The guest arrives at the front door of the new home on griha pravesh morning, and is let in.**
The opening screen is the threshold itself, painted like a real Indian doorway on the day: a carved
double door (chaukhat frame, raised panels, brass bosses, a kunda knocker on each leaf), a toran of
marigolds and mango leaves strung across the lintel with marigold strings falling down the frame,
**शुभ** and **लाभ** painted in kumkum on either side, a purna kalash with a coconut by the step, two
clay diyas, and a rangoli on the red-oxide floor.

Everything after the door is *inside the home*, read top to bottom like walking through it: the
family's framed photo of the house, a letter in the angan under the tulsi with the brass nameplate as
its signature, the wall calendar, the dining table with the day's plan, the stairs (how we got here),
the wall of framed photos, the guest register, and finally the floor again — a rangoli and
"शुभ गृह प्रवेश". Symbols used: toran, kalash, rangoli, diya, Shubh-Labh, tulsi. No swastika.

Two materials carry the page, the way they carry a house: **lime-washed wall** (every reading surface)
and **wood** (the door, frames, the dining table). Brass is the metal for small things (studs, knocker,
nameplate). Marigold and mango-leaf green appear only as the flowers and leaves themselves — never as
UI tints. Kumkum red is reserved for what would be painted in kumkum: Shubh-Labh, times, dates.

## The one bold thing

Tap the door (a real `<button data-wm-open>`; after a moment the leaves creak ajar on their own and
a sliver of lamplight shows through the gap, with "Tap the door to come in"):

1. both leaves swing **inward** in 3D — perspective on the doorway, hinge-side `transform-origin`,
   the right leaf a beat behind the left — and their backs (plain battened wood) turn into view;
2. warm lamplight inside the house spills out across the threshold as a widening wedge on the floor,
   over the rangoli; a bloom lights the wall around the frame;
3. the toran sways once (each leaf and string a few ms after its neighbour) from the air of the door;
4. you **step inside**: the whole scene scales towards the doorway until the lamplight fills the
   screen, then the light fades and you are standing in the home (the page).

Then calm: no section entrances, no scroll effects. Diyas flicker only on the gate, which is gone
once you are in. A second tap skips to the end.

## Tokens (palette `teak`, the default)

| Token | Hex | Role |
| --- | --- | --- |
| wall | `#ECCB97` | chandan lime-wash — every reading surface |
| floor | `#8C3B22` | red-oxide floor — gate floor, closing band |
| wood | `#7B4321` | teak — door, frames, dining table |
| brass | `#CFA041` | studs, knocker, nameplate |
| marigold | `#F5A50F` / `#E3761A` | toran flowers only |
| leaf | `#4F7F2C` | mango leaves only |
| kumkum | `#B5231B` | Shubh-Labh, times, dates (large text only) |
| ink | `#3A2112` | body text (11:1 on wall) |

Palettes (`content.theme.palette`):
- **teak** — chandan wall, teak door, red-oxide floor.
- **neel** — lime-white wall, Jodhpur indigo-washed door, kota-stone floor, indigo ink.
- **haldi** — turmeric wall, bottle-green door, red-oxide floor.

**Type** — two families with Latin *and* Devanagari:
- *Yatra One* (display): hand-painted signage letterforms — the family name painted on the wall,
  Shubh-Labh, headings, times. Never below 1.25rem.
- *Hind* (text, 400/500/600): plain, sturdy reading text and form labels.

Scale: major third (1.25) from a 17px base — 17 / 21 / 26.5 / 33 / 41.5px; hero name
`clamp(2.5rem, 11vw, 4.25rem)`, shrinking by length for very long names.

## Layout

Mobile first (390×844). One centred axis for ceremonial things (door, name, letter, closing);
event chits and the form are left-aligned because they are scanned. Reading column ≤ 34rem; the
table band and floor band are full-bleed materials; the photo wall widens to 46rem on desktop.

```
 GATE (full screen)                    PAGE (inside)
 ┌───────── wall ─────────┐            ॥ invocation ॥
 │   ॥ श्री गणेशाय नमः ॥   │           ╭~ marigold swag ~╮
 │    The Sharma family    │           │  framed photo   │   hall
 │ ◡◡◡◡ toran ◡◡◡◡◡◡◡◡◡◡  │           The Sharma family
 │ शुभ ┃ ▢ ◦ ┃ ◦ ▢ ┃ लाभ   │           invite you to …  / date / place
 │     ┃  ○  ┃  ○  ┃      │               (tulsi)
 │ ⚱   ┃ ▢   ┃   ▢ ┃  ⁂   │           letter from the family     angan
 ├──────── threshold ──────┤           [ brass nameplate ]
 │      ✿ rangoli ✿        │           wall calendar + countdown
 │  invite you to the …    │         ▓ teak table: chits on runner ▓ dining
 │  Tap the door to come in│           stairs: how we got here
 └──── red-oxide floor ────┘           salon wall of framed photos
                                       guest register (ruled paper)
                                       with best compliments from: small brass plates
                                       can't find us? call
                                     ▓ floor: rangoli, शुभ गृह प्रवेश ▓
```

## Review against the brief — what changed after the first pass

- First pass put the page on a pale cream with clay accents. That is the generic "warm invitation"
  default; replaced by the materials of an actual Indian home — a saturated lime-washed wall
  (chandan / lime-white / turmeric) and a red-oxide or kota floor — with kumkum (not terracotta) as
  the only red.
- Events as rounded cards with soft shadows → paper chits laid on a block-printed runner on the
  teak dining table, square-cornered, hard contact shadow, alternately skewed a fraction of a degree,
  the time painted large first (the muhurat is what guests need).
- Countdown as four boxed tiles → a tear-off wall calendar showing the day, with the time left as one
  sentence beneath it.
- Gallery grid → a salon wall: wooden frames with mats in a wide/tall rhythm, each on its own nail,
  tilted a degree or less (seeded per site).
- Headings: no eyebrow labels, no capitals, no numbered markers except the story (a real sequence),
  which is drawn as rangoli dots between moments.
- Hosts as a list → the brass nameplate every Indian home has by its door; it signs the letter.

## Rejected defaults

Mandala clip-art and gold foil; swastika; generic diya bokeh and confetti; script fonts; fade-up on
every section; a parallax hero; middle-dot meta lines; '→' on buttons.

## Motion

- Easing: `cubic-bezier(0.23,1,0.32,1)` out for anything arriving, `cubic-bezier(0.77,0,0.175,1)`
  for the zoom through the door; the door leaves use a heavy in-out (a big door starts slowly) — never
  plain ease-in. Only transform, opacity and filter are animated.
- Orchestrated with Motion's `useAnimate` (gate.tsx); the toran sway, creak hint and diya flicker are
  CSS keyframes keyed off `data-tr-stage`.
- Reduced motion: `<MotionConfig reducedMotion="user">` plus the media query in `toran.css` — the gate
  just fades away (0.4s), no creak, no sway, no flicker, no zoom. Markup never branches on
  `useReducedMotion()`; it is read only inside the click handler.
- Gate safety: page in the DOM (inert while closed), scroll locked only while closed, `<noscript>`
  shows the page, opened state remembered per slug in sessionStorage, `skipIntro` renders it open.

## Notes

- The door leaves are HTML (for the 3D swing) with an SVG drawn per face; wood grain is CSS
  gradients so palettes swap by custom properties alone. SVGs use no gradients/ids, so any number
  of instances can render on one page.
