# Godh — design notes

Template key `babyshower-godh`. Class prefix `gd-`. A godh bharai (Marathi: dohale jevan / oti bharan) invitation.

## Concept

**Godh bharai means "filling the lap".** The invitation is a silk sari seen from above, laid out lengthwise down the
page. The top of the page is the pallu: an open stretch of silk (the lap) and, across the full width, the pallu's
broad woven border. The rest of the page is the body of the sari: plain silk with sparse zari butis and a narrow
woven selvedge down both edges, ending in a cross band.

## The one bold thing

**Blessings drop into the lap one after another, then her name is woven into the border.**

1. *Closed.* The pallu lies empty (only the soft hollow where the cloth sags). The middle of the border is bare
   warp: plain field colour with undyed gold warp threads, no name yet. One line ("You’re invited to a godh
   bharai") and one control, "Fill her lap with blessings" (`data-wm-open`).
2. *Filling.* In the order they are given: a coconut tied with a mauli thread, two mangoes, a pomegranate, a box
   of laddoos, a ring of marigolds and jasmine, and last, for the baby, a silver rattle. Each falls from above
   the cloth: it starts large (closer to the eye), drifts a little sideways and turns, then lands with a small
   squash and settles at its resting angle. Its shadow (the same drawing, darkened and blurred) starts wide and
   faint and tightens under it as it lands. The hollow deepens as the lap fills.
3. *The weave.* When the lap is full, six rows of bare warp are carried off one pick at a time, bottom to top,
   alternating left and right, each with a gold weft thread at its edge. The name is revealed as zari: a
   metallic gradient with the weft lines running through it. Then subtitle, date and place fade in.
4. *Open.* Final; nothing animates. The rest of the page is still: no scroll reveals, no hover flourishes.

`stage.tsx` holds the stage (`closed` / `filling` / `open`, published as `data-gd-stage`). All timing lives in
`TIMING` (config.ts) and reaches CSS as custom properties (`timingVars`), so the settle timer and the keyframes
agree. Only transform and opacity animate. `skipIntro`, hidden hero and scrolling past the closed hero all end in
`open` (scrolling starts the fill). Reduced motion: the blessings fade in one by one in place, the warp rows fade
instead of sliding, and the meta fades without moving (CSS block in godh.css, plus `<MotionConfig reducedMotion="user">`).

Whose name: the mother-to-be's, when a host's role says so (Mom-to-be, Mother-to-be, Aai…); with a pair she is
woven large and her partner beneath at half size in italic ("& Aniket"). Without a pair, her name or the title.
`fitLength` (longest word, partner line at half) sizes the type so "Venkataraghavan & Bhuvaneshwari" fits at 390px.

## The still-life

`blessings.tsx`: flat SVG painted from above with soft radial paints (one shared `<defs>`), light from the top
left, no outlines and no faces (the coconut's eyes are left off on purpose; with a tilak they read as a face). The
objects keep their own colours on every silk. Coordinates are literals so server and client markup match.

## Tokens

| Token | Haldi | Paithani | Rani | Role |
| --- | --- | --- | --- | --- |
| silk | `#E9B422` | `#1E5E46` | `#B0144F` | the sari |
| silk-lit / shade | `#F6CC52` `#C48D14` | `#2B765A` `#123F2F` | `#C62762` `#860C3A` | sheen |
| ink | `#3A2108` | `#F6EBD0` | `#FFF1DE` | text (≥ 6:1) |
| ink-soft | `#5C3A10` | `#CAD8C2` | `#F7D3DC` | secondary text (≥ 4.9:1) |
| accent | `#7A1424` | `#E8C670` | `#F6D57E` | small coloured text (≥ 4.7:1) |
| field | `#7A1424` | `#8E1A52` | `#145A3C` | the border's ground, the Send button |
| motif | `#3D7A45` | `#F08AB2` | `#F08AAE` | dots woven in the border |
| gold / lit / deep | `#D9A93A` `#F7DE8E` `#9C7020` | `#D6AE55` `#F3DB95` `#9A7630` | `#E0B655` `#F8DE96` `#A07A2C` | zari |
| floor | `#2B1E14` | `#14110E` | `#1F1216` | beside the sari on wide screens |

Type:

- **Tiro Devanagari Marathi** (display, roman and italic; Latin and Devanagari): the woven name, headings, the
  message, numerals and the Marathi closing "आशीर्वाद द्यायला नक्की या" (do come and give your blessings). Its
  Latin has the weight and bracketed serifs of letterpress, which reads well as zari.
- **Proza Libre** (text): a humanist sans with open forms, for everything that is read.

Geometry: the sari is one centred length, 44rem at most, on a dark floor (a shadow beneath it on desktop).
`--gd-sel` is the selvedge width, `--gd-pad` where content starts. The pallu band and cross bands run the full
width over the selvedges, as a pallu border does. Content is left-aligned; only the pallu is centred.

## Rejected defaults

- **Pastel felt, nursery props, clouds and storks** (Lullaby's territory) and **glass bangles** (Valaikappu's):
  Godh is silk and the actual offerings of the ceremony.
- **A photo-led hero**: the hero is the lap itself. The cover photo sits below as a print laid on the silk.
- **Gold-foil-on-cream card**: the whole page is coloured silk, so it reads as cloth, not paper.
- **Cartoon fruit with outlines and faces**: painterly fills, real proportions, no eyes.
- **Fade-up sections, hover lifts**: one moment only.
