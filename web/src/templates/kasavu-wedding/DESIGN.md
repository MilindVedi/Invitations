# Kasavu — design notes

Template key `wedding-kasavu`. The quiet, modern choice in the wedding catalogue. Class prefix `ks-`.

## Concept

**The invitation is a length of Kerala kasavu: unbleached handloom cotton with one gold zari border.** Kasavu
is the opposite of a wedding silk: almost all of it is plain ivory cloth, and its whole beauty is the single
woven band of gold at the edge (often with a fine coloured line beside it). This template takes that
restraint literally: near-empty ivory, one gold line, and beautiful type. Nothing on the page is religious,
so it suits Kerala Hindu and Christian weddings and urban couples alike.

Two materials only:

- **The cloth**: unbleached cotton, warm ivory (or charcoal for the evening palette). A faint handloom weave
  (1px warp and weft lines, a few slubs and fractal grain, all CSS and an inline SVG filter, no image files).
- **The zari**: a 3px rounded metallic band (shadow, highlight, body) with a fine diagonal twist across it,
  then a gap, then a 1px companion line. The broad band always sits on the cloth's *outer* edge, the way the
  kara sits on a mundu. In Pacha the companion line is temple green.

## The one bold thing

**One zari line runs the whole length of the page, like the selvedge of the cloth.**

1. *The weave (on open).* The intro shows the names on bare ivory, with only a short stub of zari hanging from
   the top edge, and one control: "Open the invitation" (`data-wm-open`). On open, the thread runs down the
   selvedge. As its tip passes the frame it splits off and weaves round the names: across the top (twice as
   fast, like a shuttle across the warp), down the right side, back along the bottom. Meanwhile the selvedge
   keeps running to the bottom of the hero. Every leg moves at the same thread speed: loom.tsx measures the
   hero's proportions on open and kasavu.css derives each leg's delay and duration from them. Subtitle,
   date and place fade in once the frame has closed.
2. *The selvedge (on scroll).* Below the hero, the same line keeps threading down the page. Its tip stays
   about 72% down the viewport. It is drawn by sliding a full-length line inside a clip
   (`translate3d`, never `scaleY`), so the twist never stretches. Whatever branches off it is woven in as
   the tip arrives (`data-ks-knot` gets `data-on`):
   - **heading rules**: the thread turns off the selvedge and runs up to each heading's first line;
   - **the timeline spine**: each event (and story moment) is a diamond knot tied on the line (solid for
     events, hollow for story);
   - **the gallery frame**: the thread leaves the selvedge, runs across the top, down the right and back
     along the bottom;
   - **the end**: the line finishes in a few loose warp threads (the fringe) above the closing സ്വാഗതം.

After that the page is still: no fade-up sections, no hover flourishes.

## Tokens

| Token | Kasavu | Pacha | Sandhya | Role |
| --- | --- | --- | --- | --- |
| cloth | `#F1ECDF` | `#F0EDE2` | `#262422` | ground |
| cloth-deep | `#E7E0CE` | `#E4E2D3` | `#302D2A` | error fill |
| ink | `#2B2620` | `#22302A` | `#F1E9D8` | text, names |
| ink-soft | `#675E51` | `#56645A` | `#B9AF9C` | secondary text |
| accent | `#85621F` | `#1E5B40` | `#E0BD72` | small "gold" text (times, dates); passes 4.5:1 |
| gold / lit / deep | `#B68C3E` `#E2C47C` `#8A6727` | same | `#CFA75A` `#EDD08A` `#9C7834` | the zari band |
| companion | gold | `#1E5B40` | gold | the fine line beside the band |

Type:

- **Bodoni Moda** (display; optical size axis, normal and italic). Names at weight 500 with the opsz axis at
  its high end: hairline contrast, like a printed card. The first name sits left and the second right, with a
  small italic ampersand between them: a diagonal, like warp crossing weft. Long names step down using
  `--len` (the longest word) and never break mid-word.
- **Manjari** (text, Latin + Malayalam). A Malayalam face first, so the closing സ്വാഗതം, the RSVP's നന്ദി and
  anything the owner types in Malayalam render natively. Bodoni falls back to Manjari for Malayalam names.

Geometry is one column (44rem on desktop). `--ks-sel` is where the selvedge runs and `--ks-pad-l` is where
content starts. The hero frame, heading rules, knots, gallery frame and fringe are all positioned from those
two values, so they meet the same thread at every width.

## Rejected defaults

- **Kolam's vocabulary** (silk borders, jasmine strings, a line drawing round a photo window) and a
  temple-arch cover: Kasavu has no ornament except the one line. The jasmine/thulasi accent was dropped
  as well; restraint is the point.
- **Centred everything**: content is left-aligned against the selvedge, the way the cloth's border runs
  along one edge. Only the framed hero is centred.
- **Cormorant / Playfair**: the usual wedding serifs. Bodoni Moda's optical sizes give finer contrast at
  name size and stay sturdy at event-name size.
- **Pill buttons for Directions, Calendar, Call**: these are text links with a gold underline. The only
  solid object on the page is the RSVP's Send button.
- **Drawing the line with `scaleY`**: it squashes the zari's twist. Lines slide inside clips instead.
- **A scroll-locked gate**: the page below is real and readable. Scrolling past the closed hero simply
  opens it.

## Motion

- Weave: `--ks-weave` (2000ms phone, 2200ms desktop) is the time for the selvedge to run the hero's full
  height; every other leg is derived from it. Linear, because a thread travels at a steady speed. The stage
  settles to `open` after `TIMING.settle`, and nothing replays on re-render.
- Knots: heading rules 480ms ease-out. Gallery frame 650ms + 900ms + 650ms linear, in sequence. Diamonds
  fade and settle in 300 to 420ms. Fringe 520ms with a 40ms stagger.
- `skipIntro` (editor live preview, picker cards): the stage starts at `open`, with the frame already woven and
  no button. The selvedge still follows scroll.
- Reduced motion: `<MotionConfig reducedMotion="user">` for the RSVP swap. In CSS, every zari segment is
  already in place and fades in (opacity only), the selvedge is drawn in full, and knots and the fringe fade.
  The markup never changes.
- No-JS: a `<noscript>` style shows the final state.
