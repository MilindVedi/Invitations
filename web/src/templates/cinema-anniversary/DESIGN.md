# Silver Screen — design notes

Template key `anniversary-cinema`. Anniversary invitation. Class prefix `ss-`.

## Concept

**A night at an old Bombay single-screen — Regal, Liberty, Eros, Plaza — and the couple's years together are the
feature presentation.** The guest sits in the stalls: a lit marquee sign above the proscenium, a velvet curtain,
a deco pelmet with the couple's initials stitched in brass, and rows of seat backs in silhouette in front of them.
Everything after the opening is the rest of the evening at the pictures — the credits, the film leader counting
down, clippings cut from the reel, the show-timings board, stills in the lobby case, a paper ticket, the box office.

Materials:

- **Teak and velvet** — the auditorium: panelled walls (a faint vertical fluting, the way Bombay deco interiors are
  lined), crimson curtains.
- **Brass** — every fitting: the sign frame, the proscenium step, rails, buttons. Brass is metal, so it appears as
  lines and solid fittings, never as gradient text.
- **Light** — warm filament bulbs and the projector. The only things that glow.
- **Paper** — the ticket, the only cream surface on the page. It reads as the one thing you take home.

## The one bold thing

Tap the paper ticket on the stage front → the ticket is punched → the marquee bulbs chase on one by one around the
"Now showing" sign → the sign lights → the curtains draw apart as tableau drapes (each panel gathers to its side
and its inner hem lifts into a swag, folds deepening as they bunch) → the projector throws the title card on the
screen with a flicker and a focus pull: *Now showing — 25 years of Suresh & Lata*, set like a 70s Hindi film
title, extruded letters and all. The bulbs chase twice more and settle, lit and still.

Then calm: nothing else moves on its own. Motion afterwards only answers the guest — the guest count on the ticket
stub, and the stub tearing off along its perforation when the reply is sent.

## Tokens

| Token | Regal | Role |
| --- | --- | --- |
| house | `#2A1912` | auditorium / page (teak in the dark) |
| house-lit | `#3B261C` | panels on the page, the letter board |
| velvet | `#8C1427` | curtains, pelmet |
| velvet-deep | `#470812` | fold shadows |
| brass | `#C9A251` | fittings, rules, headings' details |
| brass-light | `#EBD49A` | lit sign letters, small text on dark |
| cream | `#F3E6C9` | text on dark |
| ticket / ticket-ink | `#F1E3C2` / `#9B1B2C` | the paper ticket and its print |
| bulb | `#FFE6A3` | filament glow |

Palettes (`content.theme.palette`):

- `regal` — crimson velvet, brass, cream (default; the 1930s Regal/Eros evening).
- `matinee` — a 60s matinee: deep teal house, coral curtains, pale gold, teal-printed ticket.
- `silver-jubilee` — silver-gelatin greys with a single gold (bulbs, sign, rules). A film that ran 25 weeks was a
  "silver jubilee" hit; a 25-year marriage is the same word.

**Type**

- *Limelight* — art deco display with marquee-letter proportions: the sign, the names, headings, show times,
  "Admit 2". Never below ~1.25rem.
- *Libre Caslon Text* — text. Caslon was built for small sizes and has an old-printed-programme warmth; its
  italic sets roles in the credits, form labels and quiet lines.

Scale from a 17px base, ratio ≈1.414: 15 / 17 / 24 / 34 / 48px, names `clamp(2.6rem, 13.5vw, 6rem)`.
Line height 1.7 for Caslon body on dark (serif + light-on-dark wants air). Measure ≤ 34ch for centred text.

## Layout

The hero is one screen: the cinema seen from the stalls. Below it, one centred column (≤ 44rem) on the teak wall.
Ceremonial lines are centred; the show-timings board and the ticket form are left-aligned because they are scanned
and filled in.

```
 ○○○○○○○○○○○○○○○○○○○○○○○○○       ← bulbs (chase on)
 ○      Now showing      ○       ← lit sign, Limelight
 ○○○○○○○○○○○○○○○○○○○○○○○○○
 ▀▀▀▀▀▀▀ pelmet  (S ✦ L) ▀▀▀▀▀    ← velvet swags, brass fringe, initials in a deco fan
 ▓▓│     25 years of      │▓▓
 ▓ │     SURESH           │ ▓     ← the screen: title card over the cover photo
 ▓ │       &              │ ▓        (no photo: projector hot-spot on dark)
 ▒ │     LATA             │ ▒     ← curtains gathered as tableau drapes
   └──────────────────────┘
     Sat 9 January 2027             ← stage front: date and venue (the ticket waits here)
     The Bombay Gymkhana
 ▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂▃▂         ← seat backs in silhouette
──────────────────────────────────
  credits      role (italic) / name (Limelight)       — hosts, then the message
  film leader  circle, cross-hair, days in the middle — countdown
  clippings    frames cut from the reel, sprockets, edge-printed dates — story
  letter board grooved felt, time large, show name, venue — events
  lobby case   brass-framed glass, stills on cream mats — gallery
  ticket       form on the body, "Admit 2" on the stub — RSVP
  thanks       end-credits roll: italic brass role, names in Limelight — compliments
  box office   arched window — contacts
  "Picture abhi baaki hai…" — closing
```

## Pass two: what read as default, and what replaced it

- *First plan:* section headings flanked by triple "streamline" speed lines. That is ornament on every heading — the
  same tic on every block. → Headings are plain Limelight; each section is identified by its object instead.
- *First plan:* the years as a giant numeral with a small "years" label (the big-number-small-label default).
  → The figure lives inside the title line the way a film title would set it: "25 years of / Suresh & Lata".
- *First plan:* cream page with crimson accents — close to the cream-serif-terracotta cluster and to Jharokha's
  ivory card. → The page stays in the dark auditorium; the ticket is the only paper.
- *First plan:* gallery as a swipe carousel (Jharokha has one). → A still lobby display case, a small grid.
- *First plan:* a fixed full-screen overlay as the gate. → The curtains are part of the hero and stay, drawn back,
  framing the title card: the gate becomes the set.
- Avoided: all-caps tracked labels, middle-dot meta strings, a mono face for data, "→" on buttons, cards with one
  radius and one grey shadow. Edge codes on the film clippings ("1A", "2A") are real sequence numbers on real film.

## Motion

- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (out) for entrances; `cubic-bezier(0.77, 0, 0.175, 1)` for the
  curtain travel. Never ease-in.
- The opening is CSS keyed off `data-ss-stage` (`closed` → `opening` → `open`) so it runs on the compositor;
  only transform, opacity, clip-path and filter animate. Motion (MotionConfig `reducedMotion="user"`) handles the
  RSVP swap and the stub tear.
- A second tap during the opening jumps to the end; opened state is remembered per slug for the session.
- Reduced motion: no chase and no drape travel — the curtains fade out, swap to their drawn-back position while
  invisible, and fade back; the title card simply fades in; the stub drops without rotating.

## Lessons from building it

- The drawn curtain needs both a strong gather (scaleX ≈ 0.27) and a high swag lift (inner hem at 30%) — at 0.2
  and 40% the drapes read as two thin strips, not tableau curtains. Mid-travel the swag curve is the best frame.
- Grain multiplied into the ticket paper turns cream to grey; the ticket keeps only a soft highlight.
- Long single names: size from the longest *word* (Limelight is wide and the drapes take ~14% each side), and
  break words only as a last resort.
- The page stays inert only after hydration, so readers without JavaScript get working links; the curtain
  still covers the hero until the noscript style draws it.
