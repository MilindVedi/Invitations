# Instant — design notes

Template key `engagement-instant`. The playful, modern choice in the engagement catalogue, for young urban
couples. Class prefix `in-`.

## Concept

**The engagement as a stack of instant-film photos in a scrapbook.** The page is a sheet of paper (kraft,
blush or mint). On it: one camera, a handful of instant photos with captions written in their white borders,
strips of washi tape, a note, and index cards pinned up with push pins. Nothing is religious or regional, so it
suits any couple; Kalam also covers Devanagari for an invocation or Hindi names.

Different on purpose from the other engagement designs: Jharokha is a velvet envelope and a wax seal, Mehendi
is henna linework. Different from Silver Screen (anniversary): no film strips, no sprockets, no cinema titles.
This is a pocket camera and a scrapbook.

## The one bold thing

**The cover photo prints and develops.** The intro shows a chunky instant camera at the top of the page and one
control, "Open the invitation" (`data-wm-open`). On open:

1. The motor pushes the photo out of the slot (1250ms, a steady push that eases at the end). The print window
   is clipped at the slot, so the photo really comes out of the camera.
2. It drops a few pixels and settles at a slight, seeded tilt (420ms, a small overshoot).
3. It develops: a milky grey-green haze clears to a dark, muddy base and the picture comes up through it
   (opacity only: base, picture, haze layers, about 3s).
4. A caption writes itself in the white border, line by line: "Tara", then "& Kabir". A strip of film colour
   slides off each line with a soft leading edge, so the handwriting appears left to right like a pen.
5. Subtitle, date and place fade in under the photo.

Without a cover photo it develops into a colour field (palette gradient with a light leak) with the couple's
initials and a doodled heart. Stage machine in stage.tsx (`closed` → `printing` → `open`); every timing is in
config.ts `TIMING` and reaches the CSS as custom properties. Scrolling past the closed hero opens it.

After that the page is still, apart from one small interaction: **tapping a gallery photo picks it up** (it
straightens, lifts 10px, scales 1.07 and its shadow grows — 200ms; tap again or tap another to put it down).

## Sections

- **Note**: the message, handwritten on a ruled card taped to the page; families under it.
- **Countdown**: chunky narrow numerals, handwritten units.
- **Story**: a loose scatter of instant photos, each with tape, a seeded tilt, its title and date written in the
  border and the text underneath. Alternates left/right on phones; two staggered columns on desktop. A moment
  without a photo gets a colour field with a doodle (heart, star, ring, sparkle, smile).
- **Events and RSVP**: index cards pinned with a push pin, slightly tilted.
- **Gallery**: instant photos dropped in a grid (2 columns phone, 3 desktop), tilted and taped.
- **Closing**: "See you there!" with doodles.

## Tokens

| Token | Kraft (default) | Blush | Mint | Role |
| --- | --- | --- | --- | --- |
| paper | `#D9BD94` | `#F2D4CC` | `#D3E8DB` | ground, with SVG grain |
| ink | `#2A1C12` | `#1C2440` | `#1B2A24` | text, caption, outlines |
| ink-soft | `#5B4331` | `#4A4E68` | `#42564D` | secondary text (5:1+ on paper) |
| accent-text | `#8C0F25` | `#A0233F` | `#B02C16` | dates, small coloured text, primary button (5:1+ on paper, 6.4:1+ on film) |
| accent | `#B3122E` | `#D9566E` | `#E4462E` | doodles, pins, squiggles: graphics only |
| film | `#FBF8F1` | `#FFFDF9` | `#FFFDF8` | photo borders, cards, notes |
| camera / band | cream / cherry | navy / pink | tomato / white | the camera body and its stripe |

Tape colours and colour-field gradients per palette are in config.ts.

Type:

- **Kalam** (handwriting, Latin + Devanagari): captions, the names, the note, labels, units. A loose Indian
  handwriting that is always legible, never a script.
- **Bricolage Grotesque** (text and headings): body at normal width; headings, numerals, event names and the
  colour-field initials at weight 800 with the `wdth` axis at 78, like label-maker stickers.

Names: one caption line per name ("Tara" / "& Kabir"), sized from `--len` (the longest word) and the photo
width so "Venkataraghavan & Bhuvaneshwari" fits at 390px.

## Rejected defaults

- **Film strips, sprocket holes, a cinema countdown**: that is Silver Screen. One camera, square instant photos.
- **A script face for the names**: hard to read on a phone. Kalam is handwriting, not calligraphy.
- **The rainbow stripe on the camera**: trade dress of a real brand. One palette-coloured band instead.
- **Revealing the caption with `clip-path` or a typing effect**: the pen is a sliding strip (transform only).
- **Fade-up on every section**: only the print moves on its own.
- **Polaroid by name**: it is a trademark; the copy says "instant photo".
- **Cream + terracotta serif look**: kraft paper is a real material here, with cherry, and a grotesque.

## Motion

- Print: see above. `skipIntro` (live preview, picker cards) starts at `open`: photo out, developed, caption
  written, no button. Re-renders never replay.
- Gallery lift: 200ms ease-out, transform plus a shadow layer's opacity. Buttons scale to 0.97 on press.
- RSVP swap: Motion, under `<MotionConfig reducedMotion="user">`.
- Reduced motion (CSS): the photo is already out of the camera, still hazy, with the button over it; opening
  only fades (haze clears, caption and meta fade in). Gallery photos lift by shadow alone. Markup never changes.
- No-JS: a `<noscript>` style shows the final state.
