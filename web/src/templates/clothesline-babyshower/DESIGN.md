# Aangan — design notes

Template key `babyshower-clothesline`, occasion `BABY_SHOWER`, folder `clothesline-babyshower/`. Class prefix `cl-`,
fonts namespaced `--cl-font-*`.

## Name

**Aangan** (courtyard) rather than "Clothesline". The picture is an Indian home's open-to-the-sky space, the
terrace or courtyard where the washing goes up every morning. "Clothesline" names the object; "Aangan" names the
place and the feeling, and it reads well next to the picker's other one-word names (Lullaby, Godh, Valaikappu).

## Concept

**The little clothes are already washed and drying in the sun.** The hero is a terrace: a clear sky, the sun in
one corner, the lime-washed parapet at the bottom. Two cotton ropes sag across it. The parents' names are
block-printed on the two largest garments: a jhabla and a little kurta, with the `&` on a langot between them.
The lower rope holds a cap, a pair of booties and a sewn cloth tag with the day, date and place. Below the
parapet the page is written on the whitewashed wall. Event details hang as cloth tags from a length of twine,
the cover photo is pegged up like a print, and the page ends with one empty peg on the line, waiting for the
baby's own clothes.

Gender-neutral by design: haldi, sea green, rani, indigo. No pink-or-blue binary, no storks, no hearts, and no
exclamation marks in the template's own words.

## The one bold thing

Closed, the ropes are empty with the wooden pegs already clipped on. On **Open the invitation** (a real
`<button data-wm-open>`) the clothes go up one after another, left to right, top line first, every 430 ms. Each
drops onto the rope (a stiff spring on `y`), the pegs bite (a quick squash), and the cotton sways on a loose
spring in `skewX` before it settles. Skew keeps the top edge, the part held by the pegs, fixed, so the cloth
moves like fabric and never pulls off its pegs. Then the subtitle fades in. After that only a faint CSS breeze
plays, every garment on its own phase. Tapping a garment billows it away from your finger on a spring
(`useMotionValue` + `animate`), so the spring is decorative and interruptible.

Everything else is still: no section entrances, no scroll effects.

## Geometry (clothesline.css)

Each line is a size container whose items all sit in one grid cell, so the line is exactly as tall as its
longest garment, and the editor's re-renders never need measuring. The rope is a quadratic curve with depth
`--k · width` (6% on phones, 4% wide). A garment centred at `--x` hangs from `y = sag·(1 − (2x − 1)²)` and is
tilted to the rope's slope there, `atan(4k(1 − 2x))`, all in CSS. Positions and widths per slot (phone/wide) come
from `model.ts → hang()`.

## Names that fit

`toPrint()` sets each name one word per line. A word longer than nine letters is broken near its middle, after a
vowel where possible ("Venkata-" / "raghavan", "Bhuvane-" / "shwari"), with a visible hyphen. The type size is
the smallest of a cap (2.9rem), the print box width ÷ (longest line × 0.64 em), and its height ÷ line count.
The real names are in an sr-only `<h1>`; the printed ones are `aria-hidden`.

## Tokens

| Token | Whitewash & sky (`chuna`) | Mustard afternoon (`dopahar`) | Indigo dabu (`dabu`) |
| --- | --- | --- | --- |
| sky top → low | `#9CC8E3` → `#E1F0F6` | `#EDBE57` → `#F8E3A9` | `#1C2849` → `#33467A` |
| wall | `#F3F3EE` | `#E4AE46` | `#1B2647` |
| ink / soft | `#1E2A31` / `#4B5961` (6.5:1) | `#2B1A08` / `#53340F` (5.6:1) | `#F2ECDD` / `#C3C6D6` (8.7:1) |
| accent (small text) | `#22597A` (6.8:1) | `#74240E` (5.2:1) | `#EDB866` (8.2:1) |
| jhabla / text | haldi `#F2BE45` dots / `#3B2306` (8.6:1) | mulmul `#FBF5E8` buti / `#8A1D47` (8.2:1) | indigo `#5470B4` buti / white (4.8:1) |
| kurta / text | sea green `#8CC4AE` buti / `#10302A` (7.2:1) | rani `#C2306A` dots / `#FFF7EE` (5.0:1) | ecru `#EFE8D6` buti / `#1E2C55` (11:1) |
| langot / & | white / `#B5402A` (5.4:1) | indigo stripe / `#FBF5E8` (8.6:1) | madder `#A93E2B` / `#F8ECD6` (5.3:1) |

Rope `#CDB78C` cotton with a dashed twist, pegs `#D2A46A` wood with a steel spring. Tags are cloth labels with
a running stitch inside the edge (tag-soft text 7:1 or better in every palette).

**Type.** Young Serif (names, headings, subtitle, numerals) has soft, swollen strokes like a hand-cut printing
block, so the names read as stamped onto cotton. Figtree is used for everything that is read: round, plain and
clear at 15–17px. Both come from the reserved pool.

## Rejected defaults

- **Felt and a hanging mobile.** That is Lullaby: no felt texture, no strings from a single point, no night sky.
  These are flat-printed cottons on a horizontal line in daylight.
- **Cream background with a serif and terracotta.** The page is sky and lime-wash (or mustard, or indigo).
- **Pastel pink/blue baby clip-art, storks, rattles, and onesies with American snap buttons.** The garments are
  Indian: jhabla, kurta with a placket, langot with ties, a cotton topi.
- **Names in a script face.** Block print is the material, so the face is a block-print serif.
- **Fade-and-rise on every section.** Only the hero moves.
- **Photo clothesline with polaroids everywhere.** Only the cover is pegged. The gallery is a plain grid.

## Requirements checklist

- Server and client render the same markup. Slots and prints are computed from content, with no `Math.random`.
  Pattern ids use `useId`.
- `skipIntro` sets `gate={false}` and the stage is `open`, with motion `initial={false}`. A guest who scrolls past
  a closed hero gets it opened. `<noscript>` shows everything.
- Reduced motion uses `<MotionConfig reducedMotion="user">`: the clothes fade onto the line in the same order
  without dropping or swaying. The CSS breeze is off and the tap billow is skipped (`useReducedMotion` gates the
  animation call only, never markup).
- Finished with no photos, one event, a single name (a larger kurta in the middle, with the langot and a small
  jhabla on the lower line), and RSVP closed.
