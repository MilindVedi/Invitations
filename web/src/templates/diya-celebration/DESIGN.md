# Diya — design notes

Template key `other-diya`, occasion OTHER. Any festive gathering at home: a Diwali party, a puja, a Lohri
night, an Eid dinner, a family get-together. The template never names a festival; the owner's title does.

## Concept

**An aangan (courtyard) at dusk, seen from the doorway.** A rangoli is drawn on the floor; clay diyas stand in
a curving row around it; a bandhanwar of marigolds and mango leaves hangs across the top. When the guest
arrives, the courtyard is dark and only one lamp has an ember. **The guest lights it — and the flame passes
from diya to diya around the rangoli.** Each new flame lifts a little of the darkness and brings one line of
the invitation into the light: who is inviting you, what for, when, where.

The hero is the gate: there is no envelope or curtain laid over the page. The scene the guest lights *is*
the top of the invitation, and it stays as the hero afterwards.

Afterwards the page is a calm, lamp-lit night (or a warm morning, in the Ivory palette): a note from the
hosts, the days left, the evening's timeline, glimpses, the reply form. The only things that move are the
flames, very slightly.

## The one bold thing

1. Dark courtyard. The first (nearest) diya carries a breathing ember; "Light the first lamp" under it. The
   diya is a real `<button data-wm-open>`.
2. Tap → that diya flares alight; the first line (hosts / invocation) comes into focus.
3. A spark hops along the curve to the next diya, which catches; and so on, nine lamps around the rangoli,
   ~3 s in all. The shade over the scene thins with every flame, the floor glow and rangoli colours rise, and
   the remaining lines (title, date, place) come into focus at evenly spaced lamps.
4. The page below unlocks. A second tap during the sequence lights everything at once.

Lines come into the light with opacity + blur only — light does not move things, so nothing slides.

## Plan, pass one

- Colour: deep indigo night `#15183D`, saffron flame `#FF9E2C`, zari gold `#E8B95A`, marigold `#F28A1A`,
  rice-flour chalk `#F3EBDD`, ivory text `#F6EAD4`.
- Type: Eczar (Rosetta, Latin + Devanagari) for the title, dates, numerals and headings — it has a hand-cut,
  slightly calligraphic warmth and its Devanagari is first-class, so an invocation like शुभ दीपावली sits in the
  same voice. Sarala (Devanagari-first sans) for text.
- Layout: centred hero, title over a centred rangoli ring, centred sections.
- Principles: one lighting sequence, then stillness.

## Review against the brief (what changed)

- *Centred, symmetric composition* is what Jharokha does (and the default for invitations). → The hero is
  **asymmetric**: text set flush-left in the dark "sky", the rangoli and lamp ring sit in perspective below
  (phone) or to the right (desktop), and the ring is open toward the text like a C. Sections are flush-left
  on one strong margin. Symmetry appears only inside the rangoli, where it belongs.
- *Near-black page with one hot accent* (a generated-design tell). → The night is clearly **blue** (indigo,
  not #111), and colour comes from the subject: marigold orange and genda yellow, mango-leaf green, sindoor,
  turmeric, peacock blue in the rangoli. The flame colour is the only "accent".
- *Gold gradients / mandala clip-art.* → No gradients on text. The rangoli is drawn as flat powder fills with
  rice-flour outlines (`vector-effect: non-scaling-stroke` so the lines stay hand-even when the disc is
  squashed into perspective).
- *A cream page with terracotta* (the other tell) is the Ivory palette's risk. → Ivory is lime-wash chuna
  with **geru** red-ochre, the real pairing of Indian floor painting (white rice-paste on a geru ground), and its
  rangoli is drawn exactly that way. Its "dark" is a cool pre-dawn shade over the floor only, so lighting the
  lamps reads as morning arriving.
- *Countdown tiles ticking seconds* would break "nothing else moves". → One large Eczar numeral (days, or
  hours on the last day) with a quiet line under it; it changes once a minute at most.
- *Event cards.* → Events are a sequence in time, so they hang on a dotted thread with a small lit diya at each
  stop; times lead, because guests scan for them.
- *Photo frames as arches or garlanded frames.* → Arches are Jharokha's; a garland over a framed photo is the
  convention for a memorial — wrong here. Photos are plain rounded rectangles with a lamplight falloff at the
  bottom edge.
- RSVP choices each carry a tiny diya whose flame lights when chosen — the hero's idea, answering the guest's
  own action.

## Tokens

| Token | Amavasya | Rangoli | Ivory | Role |
| --- | --- | --- | --- | --- |
| night | `#15183D` | `#2A0E2E` | `#F6EEE1` | page ground |
| night-deep | `#0B0D29` | `#1A0720` | `#EFE3D0` | top of the sky |
| raised | `#1F2350` | `#3A1641` | `#EADCC6` | fields, bands |
| text | `#F6EAD4` | `#FCEBDD` | `#36211A` | body |
| text-soft | `#C7C0DA` | `#E4C5D5` | `#6B4F42` | secondary |
| accent | `#E8B95A` | `#F4B942` | `#9C3A1E` | dates, links, rules |
| flame | `#FF9E2C` | `#FFA233` | `#F39A1E` | flames, primary button |
| marigold / genda | `#F28A1A` / `#F8C230` | `#F7A21B` / `#FFD23F` | `#E9821A` / `#F2B92B` | bandhanwar |
| rangoli | saffron, sindoor, peacock, turmeric | magenta, marigold, teal, yellow | white, turmeric, indigo on geru | floor |

Type scale: Sarala 17px base, major third (1.25). Title `clamp(2.6rem, min(12.5vw, 7svh), 5.4rem)` in Eczar
600 at line-height 0.98, stepping down for long words so a name like "Venkataraghavan’s" never overflows.
Headings Eczar 500 2.1rem. No all-caps, no tracked eyebrows, no middle-dot meta strings.

## Layout

```
 phone (390)                          desktop (1366)
 ⌒o⌒o⌒o⌒ bandhanwar ⌒o⌒o⌒o⌒          ⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒o⌒
 शुभ दीपावली                  ¦  ¦      शुभ दीपावली
 Vikram & Anjali Kapoor        ¦  ¦      Vikram & Anjali…          ◖ ◖ ◖
 Diwali at the                    ¦      Diwali at the          ◖  ✺✺✺  ◖
 Kapoors’                                Kapoors’              ◖  ✺rangoli✺ ◖
 Saturday, 7 November, 6:30 pm           Saturday…              ◖   ✺✺✺
 Kapoor House, Shanti Niketan            Kapoor House…            ◖  ◖
       ◖  ◖  ◖
   ◖   ✺ rangoli ✺  ◖
     ◖(tap)    ◖
 ─────────────── page ─────────────────────────────────────────────────
 cover photo · note from the hosts · hosts (flush left, one margin)
 24 days to go
 When and where — dotted thread, a diya at each stop
 Over the years · Glimpses (swipe strip) · Will you come? · With best compliments from (a still lit lamp
 by each name) · Questions? · See you by the lamps
```

## Motion

- Easing `cubic-bezier(0.23,1,0.32,1)` for things arriving (flame flare, glows), `cubic-bezier(0.77,0,0.175,1)`
  for the spark's hop (sampled into keyframes so the hop eases once, not per segment). Never ease-in.
- Animated properties: transform and opacity (flames, spark, shade, glows), filter (lines coming into focus).
- After the sequence: each flame flickers with a 2–3.5 s transform loop, seeded per lamp so they never pulse
  together. That is all that moves.
- `prefers-reduced-motion`: one tap lights every lamp together with a short fade; no spark, no flicker, no
  blur; everything readable.
- Reduced motion is CSS + `MotionConfig reducedMotion="user"`; `useReducedMotion()` is read only inside the
  click handler, never to branch markup.

## Gate safety

Page below the hero is in the DOM from the first byte but `inert` and scroll-locked until the lamps are lit;
`<noscript>` shows everything lit; lit state is remembered per slug in sessionStorage (read with
`useSyncExternalStore`, guarded); `skipIntro` renders the finished, lit state with no animation. After the
sequence the button is removed; if it had keyboard focus, focus moves to the hero text.

## Lessons from building it

- Coordinates computed with `Math.sin/cos` differ in the last digits between Node and the browser — a hydration
  mismatch on SVG attributes. Everything computed is rounded (`r2()` in art.tsx).
- `--dy-progress` must be declared on the element that receives `--dy-lit` (`.dy-court`); declared on the
  root it resolves against the fallback and the shade never darkens.
- The darkness is a layer *between* two stacked SVGs (clay below, flames above), so unlit lamps sit in shade
  while flames and the ember stay bright. The floor container has no z-index so all layers share the hero's
  stacking context.
- On short phones (≈664px tall, Safari with toolbars) the hero must still show the first lamp: top padding and
  floor width scale with `svh`, and as a last resort the gate scrolls the lamp into view.
- Static art (bandhanwar, rangoli) is memoised; each lamp catching re-renders only flames and lines. The
  sequence runs ≈3 s in production (≈3.8 s in dev).
