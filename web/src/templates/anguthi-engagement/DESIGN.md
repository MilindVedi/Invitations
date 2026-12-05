# Anguthi — design notes

Template key `engagement-anguthi`. The modern, luxe choice in the engagement catalogue. Class prefix `ag-`.

## Concept

**The ring ceremony, shot like a jewellery catalogue.** An *anguthi* is the ring; at a sagai the couple
exchange two of them. The page is a calm, matte surface (the card a jeweller photographs a ring on) with
generous whitespace and fine hairline details: corner ticks round the "plate" the rings sit on, a hairline
mount round every photograph, and the events set out as a jeweller's specification sheet (Date / Time /
Venue / Dress / Note on hairline rows). There are no religious symbols, so it suits any community; the
owner's invocation shows only if they set one.

It is deliberately the opposite of the other two engagement designs: no envelope, no velvet, no wax seal, no
palace frames (Jharokha) and no mandala or henna linework (Mehendi).

## The one bold thing

**Two rings glide in and interlock; the names are engraved inside them and the date is punched beneath
like a hallmark.**

1. *Closed.* Two rings rest apart at the optical centre of the screen, each a little turned: ring A (a fine
   band with a round brilliant held in claws) on the left, ring B (a wider plain band) on the right. One
   control: "Open the invitation" (`data-wm-open`).
2. *Joining* (`TIMING.glide`, 1500ms, strong ease-in-out). The rings glide in from opposite sides, turning
   upright as they come, and link. The interlock is a real over–under: B is drawn, A over it, then B again
   through a static clip around the top crossing. Because the glide is symmetric about the centre line the
   crossings stay on that line the whole way in, so the clip is right at every frame. The whole plate lifts
   to its final place at the same time.
3. *Glint.* As they link, one four-point glint flares on the solitaire's crown (950ms, scale + rotate +
   opacity). Once only.
4. *Engraving.* The first name is cut letter by letter along the inside of ring A, then the second inside
   ring B (opacity per letter; the step shrinks for long names so the engraving never takes more than
   ~1s). The arcs sit on the far side of each hole from the other ring's band, so the text never collides
   with the interlock. Font size is computed per name to fit its arc (`engravingGeometry` in rings.tsx).
   With a single guest of honour, ring B carries the date as a jeweller engraves it (`03.01.2027`).
5. *Hallmark.* The date is punched beneath in three hallmark stamps (day in a rectangle, month in an oval,
   year in a double-ruled box), each landing with a small scale-down "punch".
6. *Caption.* The names (large Italiana), subtitle and date/place rise in.

Afterwards the interlocked rings stay as a small still **emblem** between hairlines that opens every section,
the RSVP thank-you, and (larger) the closing. Nothing else on the page animates on its own.

## Tokens

| Token | Champagne | Rose gold | Platinum | Role |
| --- | --- | --- | --- | --- |
| surface | `#EFE7DA` | `#F3E4DE` | `#17191E` | page |
| surface-lit | `#F7F1E7` | `#FAF0EC` | `#252932` | soft light pooled behind the rings |
| ink | `#2B241D` | `#36201F` | `#EDEBE7` | text, names |
| ink-soft | `#665A4D` | `#6C4D4A` | `#A9ACB3` | secondary text (≥ 5:1) |
| accent | `#7B5C24` | `#8B473C` | `#CDD2DA` | small coloured text, engraving, hallmark (≥ 4.5:1) |
| metal deep / mid / lit / shine | `#8A672B` `#C6A15A` `#F1DDA4` `#FFF8E6` | `#97584A` `#D39A86` `#F7D5C6` `#FFF3EC` | `#6F747D` `#B9BEC6` `#EEF1F5` `#FFFFFF` | ring gradient, bevels, link underlines |
| stone / stone-shade | white / `#B9C7D3` | white / `#D2BFC4` | white / `#8E9BAA` | the solitaire |
| line | ink at 20% | ink at 20% | ink at 18% | hairlines |
| shadow | warm brown 16% | rose 15% | black 70% | the rings' soft shadow |

Type:

- **Italiana** (display): a hairline, high-contrast face with the proportions of engraved lettering on a
  jeweller's box. Names, headings, event names, compliments, countdown numerals and the engraving itself.
  Names are stacked (first / small accent ampersand / second) and sized from the longest word (`--len`), so
  "Venkataraghavan & Bhuvaneshwari" fits at 390px.
- **Jost** (text, weight 300/400/500): a clean geometric sans set light, for catalogue details, labels and
  body. Spec values at 400, body at 300.

Geometry: one centred column (38rem). Headings and the emblem are centred; the specification sheet and the
RSVP form are left-aligned blocks inside it, the way a catalogue sets its spec tables.

## Rejected defaults

- **An envelope, a seal, a curtain or any "opening gate" object**: Jharokha already opens an envelope. Here
  the rings themselves are the intro.
- **A mandala, florals or a temple arch**: Mehendi owns linework; this is about metal and light.
- **Cormorant / Playfair / Bodoni**: the usual wedding serifs (Bodoni is Kasavu's). Italiana's hairline
  strokes read as engraved, not printed.
- **Gold foil gradients on text**: the only metal is on the rings, emblem and the chosen RSVP ring; text
  stays flat ink or accent so it is readable in every palette.
- **Pill buttons for Directions, Calendar, Call**: text links with a fine metal underline. The only solid
  object is the RSVP's Send button.
- **Fade-up on every section**: after the ring moment the page is still.
- **A radio dot for the RSVP answers**: a small metal ring closes round the chosen answer instead.

## Motion

- Stage on the root, `data-ag-stage`: `closed` → `joining` → `open` (stage.tsx). Each beat of `joining` is a
  one-off CSS animation with its own delay (`--d`, computed in model.ts `beatsFor`); `open` is the same
  final state with nothing running. The stage settles to `open` after `beats.settle`; nothing replays when
  the editor re-renders.
- Rings: transform only (translate + rotate, `transform-box: view-box`). Engraving: per-letter fill-opacity.
  Glint, stamps, caption: transform + opacity.
- `skipIntro` (editor live preview, picker cards): starts at `open`, no button, rings already linked and
  engraved. Pages without a hero start at `open`. Scrolling past the closed hero opens it.
- Reduced motion: `<MotionConfig reducedMotion="user">` for the RSVP swap. In CSS the rings and plate never
  move (already linked), the glint is hidden, and the engraving, hallmark and caption fade only. Markup never
  changes.
- No-JS: a `<noscript>` style shows the final state and hides the button.
