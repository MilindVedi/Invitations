# Mehendi — design notes

Template key `engagement-mehendi`. Engagement invitation. CSS prefix `mh-`.

## Concept

**The invitation is henna on skin, read like a bride's hand: the palm, then the wrist, then the forearm.**

- **The palm** (the hero) holds the palm mandala: the couple's photo sits in its centre like a tikki, with
  rings of petals, jaali mesh, scallops and dots around it. Without a photo, a layered lotus fills the centre.
- **The wrist** is a kangan band: double lines, scallops, dots and a strip of jaali, the bangle lines every
  mehendi artist draws where the hand meets the arm.
- **The forearm** is everything else, read top to bottom along a bel (a henna vine) that runs down the left
  edge. Section headings and story moments hang off the vine, so it doubles as the timeline.

Everything is linework in one stain colour on one skin-warm paper. No gold foil, no gradients on the art,
no photography filters. The only "colour event" is the stain itself: lines are piped as dark, wet paste and
warm into the henna stain once the pattern is finished.

## The one bold thing

**The palm mandala pipes itself from a henna cone, then hides the couple's initials for the guest to find.**

1. A cone glides in and pipes the three main strokes (inner ring, petal ring, scallop ring), its tip riding
   the line. After each stroke the details bloom in behind it: dot rings, petal curls, the jaali mesh.
2. The names surface beneath it while the last ring is piped.
3. The cone lifts away and the whole pattern turns from wet paste to stain (a filter transition).
4. A quiet line invites the guest: the couple's initials are hidden in the petals, the way the groom's name
   is hidden in the bride's mehendi. Tapping the pattern (or "Show me") dims the linework and makes the
   letters glow out of it, with one ripple each. Tap again and it calms.

Each invitation hides its initials in different petals (seeded from the slug and names). Tapping during the
drawing finishes it at once. After that, the page is still: no section entrances, no scroll effects.

## Tokens

| Token | Henna | Rosewood | Peacock (dark) | Role |
| --- | --- | --- | --- | --- |
| paper | `#EBCDB2` | `#EFD3CA` | `#0F3534` | skin-warm paper (sandalwood / blush / peacock teal) |
| paperLight | `#F5E2D0` | `#F8E6E0` | `#16484A` | raised fills: fields, tikki centres |
| paperDeep | `#DDB592` | `#E2B5A9` | `#0A2626` | shading, jaali grounds |
| line | `#8B3412` | `#7B2431` | `#D7A35E` | all linework, buttons, small accents |
| ink | `#3A170A` | `#3D1017` | `#F3E1C7` | text |
| inkSoft | `#6B341A` | `#6E2F38` | `#C8B79C` | secondary text (≥ 6:1 on paper) |
| glow | `#C25A1C` | `#C2465A` | `#F2C27A` | found initials, selected RSVP keri — nowhere else |

The paste state is a per-palette filter (`brightness(.4) saturate(.6) hue-rotate(18deg)`-ish) over the stain
colour, so paste and stain are one set of paths.

**Type** — two families, both with Latin and Devanagari:
- *Amita* (calligraphic): names, headings, the hidden initials, countdown numerals.
- *Martel* (serif, 300/400/700, no italic, so the page never fakes one): all text and the invocation.

Scale from a 17px base, roughly a fourth: 14 · 17 · 21 · 28 · 36 · 48 · names `clamp(3.1rem, 15vw, 5.4rem)`
scaled down by name length. Martel text at line-height 1.7, lines ≤ 38em.

## Layout

Phone (the main canvas): one column. The palm is centred and ceremonial; the forearm is left-aligned
along the vine, because times and addresses are scanned rather than read.

```
 ╭─╮ ╭─╮ ╭─╮ ╭─╮ ╭─╮    fingertip caps
     ॥ invocation ॥
    ( palm mandala )     cone pipes it; photo in centre
   Arjun
          &
             Navya       staggered names
   are getting engaged
   date / venue
   initials hint · Show me
 ═══ kangan band ═══     wrist
 ❦ With the blessings…   vine down the left, headings hang off it
 │ families, message
 ❦ The celebrations      tikki date stamp + details
 │      ( 47 days )      countdown in a large tikki
 ❦ How it began          keri-shaped photos, vine = timeline
 ❦ Moments               fingertip frames, side-scroll
 ❦ Will you join us?     keri radio bullets fill with stain
 ❦ With best compliments  families sending wishes, names in the display face (2 cols ≥ 640px if > 4)
 ❦ If you need anything
      peacocks + lotus, closing line
```

Desktop (≥ 1024px): the palm is a sticky left half (the mandala stays in view, so the initials game is
always there); the forearm scrolls on the right with the kangan band turned vertical along its left edge.
640–1023px: the phone column, wider.

## Review of the first plan (what changed and why)

- *A gate ("tap to apply the mehendi")* → removed. It repeats Jharokha's envelope structure and locks content.
  The drawing is the opening; the page is readable from the first frame.
- *A dark henna band for the countdown* → removed: too close to Jharokha's velvet band. The countdown is a
  large tikki on paper.
- *Everything centred* → only the palm is centred; the forearm is left-aligned on the vine.
- *Names on one line with an ampersand* → a staggered, calligraphic composition (type as ornament).
- *Event cards* → no boxes: a tikki date stamp and typographic hierarchy on paper, divided by piped dots.
- *Terracotta accent everywhere* (a generated-design tell) → the bright stain is used only for the found
  initials and the selected RSVP answer; everything else is the deep stain.

## Rejected defaults

- Cream `#F4F1EA` paper → skin-warm sandalwood with a soft palm-light gradient and fine grain.
- Mandala clip-art / an image → every motif is built in code from a few geometric rules (mandala.tsx).
- Fade-up on every section → one orchestrated drawing; afterwards only the RSVP swap and the thank-you lotus
  move, both in answer to the guest.
- Uppercase eyebrows, `·` meta strings, numbered markers → none. Story moments are marked on the vine.
- Rounded-card kit → shapes come from mehendi: tikki circles, keri (paisley) photo masks, fingertip frames,
  pill buttons with a piped dotted inner ring.

## Motion

- Easing `cubic-bezier(0.23, 1, 0.32, 1)` (out) and `cubic-bezier(0.77, 0, 0.175, 1)` (in-out); the cone's
  strokes use a gentle in-out (steady hand). Never ease-in.
- The cone is driven by requestAnimationFrame with `getPointAtLength` on the lead paths (pathLength = 1, so
  dash offsets are fractions). Blooms, names and the stain are CSS keyed off stage classes `mh-s1…mh-s5`.
- The server renders the pattern hidden; `<noscript>` shows it whole, and a CSS failsafe reveals it after 6s
  if the script never runs. Reduced motion: no cone, the pattern is drawn from the start, text fades in short.
- `MotionConfig reducedMotion="user"` wraps the template; markup never branches on `useReducedMotion()`.

## Content rules

All guest-visible content comes from `toKitModel(site)` via `model.ts`. Fixed words live in `config.ts` (`COPY`).
Single honoree → one hidden initial and the name set alone. No photo → lotus centre; no story photo → the vine
marker only; no gallery/story/contacts/compliments → sections drop out.

## Editor and lessons

- `skipIntro` (editor live preview): the hero starts at the final stage, no cone; it is read once at mount, so
  turning it off later never replays the drawing. There is no gate, so there is no `data-wm-open` button.
- An `<svg>` nested inside a transformed `<g>` fills the parent viewport; reuse motif *art* (`LotusArt`) as
  groups inside other drawings instead of nesting the standalone component.
- CSS on `.mh-ink path` beats presentation attributes, including inside `<pattern>`: give pattern strokes
  their own class.
- Bloom animations (fill-mode both) own `transform`, so the "found" scale lives on a separate inner group.
