# Jharokha — design notes

Template key `engagement-royal`. Royal Indian engagement invitation.

## Concept

**The invitation is a card drawn out of a velvet lifafa, and every photograph is seen through a jharokha** — the
carved overhanging window of a Rajput or Mughal palace. Two materials only:

- **Velvet** (burgundy) is the outside world: the envelope, the night, the countdown.
- **Khadi ivory** is the invitation itself: everything the guest reads.

Gold appears only as **zari thread** — hairlines, beads (dotted strokes) and outlines, the way zardozi embroidery
sits on velvet. Never gradients, never gold text fills. The wax seal is the one solid, sculpted object.

Florals are **pietra dura** — the inlaid-stone flowering plants of the Taj Mahal's dado panels: flat, symmetrical,
garnet petals outlined in gold. Symmetry is the grammar of the whole page because it is the grammar of the
architecture it borrows from.

## The one bold thing

The opening: press the wax seal → it cracks → the flap swings open in 3D → the card rises out of the pocket →
the card becomes the page, under a shower of petals (*pushp varsha*, the real ritual of showering guests and
couples with flowers). Everything after it is quiet: still sections, slow details, no fade-up on every block.

## Tokens

| Token | Burgundy | Role |
| --- | --- | --- |
| velvet | `#4A0C17` | envelope, night bands |
| velvet-lit | `#6E1626` | velvet sheen |
| garnet | `#8C1D2F` | petals, buttons, inlay |
| zari | `#C8A35F` | thread on velvet |
| zari-deep | `#8A6526` | thread and small text on ivory (contrast) |
| khadi | `#F6EEDF` | paper |
| ink | `#3A1018` | text on paper |

A second palette (`emerald`) swaps velvet and garnet for emerald and keeps the gold and ivory — set with
`content.theme.palette`.

**Type** — two families, both with Latin *and* Devanagari, both from Indic type designers:
- *Rozha One* (Indian Type Foundry): high-contrast display for names and headings — royal without a script font.
- *Tiro Devanagari Hindi* (Tiro Typeworks): text, its italic for supporting lines, and the invocation in Devanagari.

Scale: perfect fourth (1.333) from a 17px base; names `clamp(3.6rem, 19vw, 7rem)`.

## Layout

One central axis on a card no wider than ~34rem; on desktop the card stays a card on velvet — never a landing page.
Ceremonial text is centred; event details are left-aligned inside their panel because times and addresses are
scanned, not read.
"With best compliments from" sits between RSVP and contacts in the contacts' voice: italic zari heading, one
rosette, then the names centred in the display face — one column, since the card is narrow.

```
 velvet ─ envelope ─ seal          ivory card
 ┌──────────────┐                   ॥ invocation ॥
 │╲   (seal)  ╱ │      ──open──▶     ⚘ ╭jharokha╮ ⚘
 │  ╲      ╱    │                      │ photo  │
 │    ╲  ╱      │                    ADITYA ❁ MEERA
 └──────────────┘                   are getting engaged
                                    date / venue
                                    blessings (families)
                                  ▓▓ velvet: countdown ▓▓
                                    story — gold thread drawn by scroll
                                    celebrations — place cards
                                    moments — one jharokha, swipe
                                    rsvp · compliments · contacts · closing seal
```

## Rejected defaults (and what replaced them)

- Script font for the names → Rozha One, set large and stacked.
- Gold gradient text and foil textures → gold as thread only.
- Mandala clip-art → pietra-dura plants and palace architecture.
- Four boxed countdown tiles → one line of rolling numerals, unboxed.
- Photo grid → a single palace window you swipe through.
- Fade-and-slide on every section → one orchestrated opening; afterwards only photos reveal (arch wipe) and the
  story thread draws as you scroll.

## Motion

- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (out) for anything entering; `cubic-bezier(0.77, 0, 0.175, 1)`
  for on-screen movement (flap swing, card rise). Never ease-in.
- Only transform, opacity, clip-path and filter are animated.
- `prefers-reduced-motion`: the envelope crossfades open, no petals, no Ken Burns, plants drawn already.
- Native scrolling (momentum on phones is better than any smoothing library); scroll *drives* the story thread.
- Reduced motion is handled by `<MotionConfig reducedMotion="user">` (envelope.tsx) plus a media query in
  royal.css — never by branching on `useReducedMotion()` in render, which makes server and client markup
  disagree (a hydration mismatch). `useReducedMotion()` is fine inside callbacks and effects.

## Lessons from building it

- The envelope's SVGs are stretched (`preserveAspectRatio="none"`) and keep 1px lines with
  `vector-effect: non-scaling-stroke`; pathLength-based "draw" animation does not combine reliably with that,
  so the envelope trims fade in. Drawing is used only where the SVG scales uniformly (arch outlines, plants).
- A `clip-path` reveal clips everything outside the element's box — put shutters on the photo window, not on a
  wrapper that also holds the frame and finial.
- Cusped arches: draw the lowest stretch of each side straight, or the first cusp pokes out past the jamb.
- The front of the envelope must rise to the top corners with a V-cut the flap covers; a pocket that starts
  lower shows the card through gaps beside the flap.

## Preview and demo media

`/templates/engagement-royal/preview` renders the template with `demo.ts`. Its "photos" are generated
soft-focus light studies (`public/templates/engagement-royal/demo/*.svg`) — stand-ins so frames and
transitions can be judged; real sites show the couple's uploads (JPEG/PNG/WebP — SVG uploads are refused).
