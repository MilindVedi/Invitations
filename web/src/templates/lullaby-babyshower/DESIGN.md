# Lullaby — design notes

Template key `babyshower-lullaby`, occasion `BABY_SHOWER`. Class prefix `lb-`, fonts namespaced `--lb-font-*`.

## Concept

**A godh bharai told as a nursery at dusk.** Above a crib hangs a hand-made felt mobile: a sleeping crescent moon,
two stars, two clouds and a little elephant wearing a scalloped jhool, on cotton threads from a wooden embroidery
hoop. The page is the evening passing: it opens on a lavender-and-peach dusk sky, a bank of felt clouds drifts
across, and everything practical (the day, the place, the reply) happens under a deepening night with
cross-stitched stars. It ends with the moon again and "sleep tight".

Two materials only:

- **Felt** — every drawn object: flat colour, a slightly fuzzy hand-cut edge (SVG displacement), a darker cut edge
  showing the felt's thickness, and a running stitch in thread just inside the edge.
- **Sky** — soft gradients that only ever get darker as you scroll.

Gender-neutral by default (lavender, peach, midnight — no pink/blue binary). Tender, not saccharine: no baby
clip-art, no hearts, no exclamation marks in the template's own words.

## The one bold thing

The mobile **lowers into view on its strings** and settles with spring physics, each piece swinging at the
period its string length gives it (longer string, slower swing). The guest can **drag or flick any piece**: it
follows the finger around its anchor point, the thread stretches a little, and on release it swings back with a
real pendulum's decay; the hoop tilts with the tug and the other pieces sway in sympathy. **Tapping the moon**
(a real `<button data-wm-open>`) switches it on like a night light — its glow comes up, the sky dims a shade,
the whole mobile jostles, and the invitation rises beneath it. After that: calm. Only a barely-there drift and
twist on each thread (the way a real mobile turns in still air), nothing else on the page moves by itself.

## Pass 1 — tokens

| Token (Dusk) | Hex | Role |
| --- | --- | --- |
| sky-top | `#B9AED6` | dusty lavender, top of the hero sky |
| sky-glow | `#F4CDB4` | peach horizon glow, behind the hero words |
| ink | `#2A2D54` | midnight ink for words on the evening sky |
| night | `#343A6B` → night-deep `#1A1D3D` | the night half of the page |
| moon | `#F3D58B` | butter felt: the moon, primary buttons, numerals at night |
| cream | `#FBF1E3` | thread and words at night, cloud felt |

Accent felts: peach star `#F6C9A0`, lavender-grey elephant `#A9A2C9`, peach jhool `#F2B9A0`, birch hoop `#D2A577`.

Other palettes keep the structure and swap the felts: **Mint** (mint sky, butter glow, deep teal night) and
**Blush** (rose sky, cream glow, plum night, sage elephant and stars).

**Type**
- *Delius Swash Caps* — names and section headings only. Hand-lettered, round, with a swash on each capital: the
  voice of a label sewn on a quilt. Never for body text, never small.
- *Nunito* — everything else. Its rounded terminals match felt's soft edges; 400 for reading, 700 for the few
  things that must be found fast (date, time, button labels).
- Scale: major third (1.25) from a 17px base — 17 / 21 / 26.5 / 33 / 41.5; names `clamp(2.6rem, 12.5vw, 4.6rem)`.
  The countdown numeral is the one big figure (≈ 6rem).

**Layout** — full-bleed sky, no card. One centred axis because a mobile hangs symmetrically over a crib.
Ceremonial words are centred; event details and the RSVP form are left-aligned inside their felt patches, because
times and addresses are scanned.

```
 ─────── threads to the ceiling ───────
        ╭──── birch hoop ────╮
   ☁      ✶       │        ☁
  🐘      │      ☾ (button)   ✶            dusk sky (lavender → peach)
               You're invited
            Tap the moon to open           ← gate; after the tap:
            Riya & Karan                   names / subtitle / date rise in
          are expecting a little one
  ── (hoop-framed cover photo, if any) ──   evening (peach)
          the note from the hosts
            With love from …
  ☁☁☁☁☁☁ felt cloud bank ☁☁☁☁☁☁☁
              23                            night, cross-stitched stars
     sleeps until the Godh Bharai
     ┌ - - stitched felt patch - - ┐       events
     └ - - - - - - - - - - - - - - ┘
  ⌒📷⌒📷⌒📷⌒  photo garland on pegs ⌒     gallery (horizontal swipe)
     Will you come?  (sewing-button radios)
     With best compliments from  (one felt star, names)
     Questions or directions
              ☾  Until then, sleep tight.
```

Desktop: the same column; the mobile scales up to ~560px wide and the garland and cloud bank run the full width.

**Principles**
1. Everything drawn is a felt object that could be cut and sewn by hand — if it couldn't, it doesn't belong.
2. The sky only darkens. Light words on night, dark words on evening; never text on the in-between.
3. One playful thing (the mobile). Every other section is still and quiet.
4. Words in the voice of a parent at bedtime: plain, warm, short.

## Pass 2 — review against the brief (what changed)

- *First idea:* twinkling stars at night. **Cut** — it's motion nobody asked for; stars are static cross-stitches.
- *First idea:* the cover photo as one of the hanging pieces. **Changed** — too small to see a face and it would
  compete with the moon button; the photo now sits in a birch embroidery hoop on the evening wall.
- *First idea:* countdown as days/hours/minutes tiles. **Changed** to the way children count: "23 sleeps until the
  Godh Bharai" (calendar nights in India time), one numeral, no ticking seconds.
- *First idea:* events as rounded cards with a soft shadow. **Changed** to felt patches with a running stitch —
  the same object vocabulary as the mobile, and no shadow under them.
- *First idea:* radio dots in the RSVP. **Changed** to sewing buttons that get stitched through when chosen.
- *First idea:* a photo grid. **Changed** to a nursery photo garland: threads scalloping between tiny wooden pegs,
  swiped sideways.
- Check against generic tells: no cream + serif + terracotta, no all-caps eyebrows, no middle-dot meta strings,
  no numbered markers (the story timeline is the only true sequence and it uses stitched stars, not numbers),
  no arrows on buttons.

## Rejected defaults

- Pink/blue "oh baby" palettes, storks, rattles, footprints, onesies → a felt mobile at dusk.
- Script fonts for names → Delius Swash Caps (lettered, legible), large.
- Balloons/confetti → the mobile is the only thing that moves.
- Glassmorphism or shadowed cards → stitched felt patches.
- Fade-up on every section → one orchestrated lowering + play, then still.

## Motion

- Lowering: whole mobile on a soft spring (stiffness 55, damping 10, mass 1.1); each piece starts with a seeded
  angular velocity and settles with its own pendulum spring.
- Pendulum spring per piece: period `T = 0.9s + L/250` (L = string length in px), `stiffness = (2π/T)²`,
  damping ratio ≈ 0.12 — several decaying swings, like thread.
- Drag: angle follows the pointer around the anchor (rubber-band past 48°), thread stretch up to ~18px; release
  velocity (deg/s) feeds the spring. Pointer capture; extra touches ignored. Once the invitation is open,
  pieces take `touch-action: pan-y` so a vertical swipe still scrolls the page.
- Opening: glow up (0.7s), sky dims (1.2s), jostle, then names → subtitle → date rise in (out-easing, 70–150ms
  apart). Second tap on the moon during the opening skips to the end.
- Easing `cubic-bezier(0.23,1,0.32,1)` for entering, `cubic-bezier(0.77,0,0.175,1)` for on-screen moves.
  Only transform, opacity and filter are animated.
- Reduced motion: no lowering, no drift, no dragging, no jostle; the mobile fades in already hanging still, the
  invitation crossfades open. `<MotionConfig reducedMotion="user">` + a media query in `lullaby.css`; render
  output never branches on `useReducedMotion()`.

## Edge cases designed for

No cover photo (the hoop frame is simply absent; the mobile carries the hero), one honoree (title set large
instead of the pair), very long names (balanced wrap, clamp), no hosts/message (evening collapses into the cloud
bank), one or many events, no gallery, story with or without photos, no contacts, RSVP off or closed, no deadline,
Devanagari invocation (`lang="hi"`).
