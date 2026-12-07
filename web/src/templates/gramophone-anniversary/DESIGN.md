# Gramophone — design notes

Template key `anniversary-gramophone`. Anniversary invitation. Class prefix `gm-`.

## Concept

**"Our song."** Parents' 25th, 30th or 40th, told as an old Hindi film-songs LP from the radiogram years: a
printed card sleeve, a black record with a coloured centre label, a teak turntable. The couple's names and years
("2002 — 2027") are printed on that label and turn with the record. The rest of the page is the album: the
sleeve note (the message, with a fat initial), the credits (families), the **track list** (the story, split into
side A and side B, with dates where a song's running time would be), the **liner notes** (events), the **gatefold**
(the gallery: two panels and a crease), and a **request slip**, a radio farmaish, to reply with.

There is never any sound. The page has to *look* musical: the record turning at a real 33⅓ rpm, the strobe dots
on the platter, the pilot light, the arm that swings and drops.

Different from Silver Screen (`anniversary-cinema`): no film, cinema, marquee, curtain or ticket imagery. The
object is the record and the print design of its sleeve.

## The one bold thing

Closed: the LP lies on the turntable in its sleeve, the record peeking out of the open top edge, the arm on its
rest. The sleeve front carries the names in Shrikhand, a "25 years" roundel and three ’70s arcs.

Tap **Put the record on** (`data-wm-open`; scrolling past 20% of the viewport also starts it):

1. 0–1000 ms: the sleeve is drawn down and away while the record moves onto the platter — relative to the
   sleeve, the record slides out of the top. (ease-in-out, transform only; the sleeve fades over its last 40%.)
2. 950 ms: the record drops onto the spindle (scale 1.03 → 1).
3. 1250–2150 ms: the tonearm swings from its rest (−2°) to the lead-in groove (17.5°), lifted (scale 1.025)
   for the swing and lowered at the end.
4. 2350 ms: platter and record spin up. One quadratic turn of 3.6 s (`cubic-bezier(.333,0,.667,.333)` is exactly
   t²) ends at exactly 200°/s, which is 33⅓ rpm, then hands over to a linear 1.8 s turn with no speed jump. The
   pilot light comes on.
5. 2500–2950 ms: names, subtitle and years, then date and place, rise in under the turntable.

Afterwards nothing else moves on its own. **Lift the needle** (the guest's control, and the pause that any
continuous motion needs) swings the arm back and stops the platter where it is; **Play it again** reverses it.

The stage is published as `data-gm-stage` (`sleeve` / `playing` / `still`) by `player.tsx`; every part is driven by
CSS from that attribute. `skipIntro` and pages without the hero start at `still`: record on, needle down, turning.

## Tokens

| Token | lal (default) | geet | ivory | Role |
| --- | --- | --- | --- | --- |
| paper | `#9B1D18` | `#E2A93B` | `#EEE8DA` | page |
| paper-deep | `#7E1512` | `#D29A2C` | `#E2DAC6` | countdown band |
| ink | `#F7E8C9` | `#0E3533` | `#161414` | text, buttons |
| ink-soft | `#EBC9A4` | `#173F3C` | `#45403A` | secondary text |
| accent | `#F5C451` | `#6E220C` | `#2140A0` | headings, years, small coloured text |
| sleeve / sleeve-ink | `#F4E3BF` / `#9B1D18` | `#13615C` / `#F4E3BF` | `#161414` / `#EEE8DA` | sleeve front, cover frame, gatefold |
| label / label-ink | `#F0B53D` / `#7A1411` | `#13615C` / `#F3D58C` | `#2140A0` / `#F2EEE3` | the record's centre label |
| slip / slip-ink / slip-accent | `#FBF3E2` / `#3A1310` / `#9B1D18` | `#F6EBD2` / `#0E3533` / `#6E220C` | `#FBF8F0` / `#161414` / `#2140A0` | request slip |

Contrast (WCAG): every text pair is ≥ 4.5:1 — lal accent on paper 4.99, ink 6.71, ink-soft 5.20; geet accent
5.26, ink-soft 5.50, ink on paper-deep 4.91; ivory accent 7.46, ink-soft 8.40; label inks 5.1–7.9. Spot stripe
inks (`pageStripes`, `sleeveStripes`) are shapes only, never text.

Palettes: `lal` — record-shop red with mustard; `geet` — the ’70s mustard-and-teal sleeve; `ivory` — ivory card,
black lacquer plinth and a cobalt label with one vermilion stripe.

**Type**

- *Shrikhand* — a fat, swinging ’70s display face, the swagger of film-poster and LP lettering: names, headings,
  the label, numerals. Sized from the longest unbreakable word (`--len`, ≈ 0.74em a letter) so
  "Venkataraghavan & Bhuvaneshwari" fits at 390 px.
- *Fraunces* with the SOFT axis at 100 — a warm old-style serif, like typeset sleeve notes; its italic sets roles,
  labels, dates and the slip's printed prompts.

## Geometry

The stage is one 1000 × 1080 box. Platter and record centred at (470, 520), platter radius 400, record 370,
label 38% of the record. Tonearm pivot (905, 130), stylus 640 below it: −2° rests on the post, 17.5° lands in the
lead-in groove. The record and platter are HTML elements (so their rotation is composited); the label and arm are
SVG inside them. The sheen on the grooves does not rotate — light stays put on a turning record.

## Rejected defaults

- Spinning vinyl as a loading-spinner cliché, endlessly, with no way to stop it → a real turntable with a needle
  the guest can lift.
- Film-strip, cinema or curtain imagery → the cinema template owns that; this one is the record and its sleeve.
- A cream page with a serif headline and a terracotta accent → the page *is* the sleeve's colour (red, mustard or
  ivory card with black and cobalt).
- Numbered 01/02/03 story markers → real track codes (A1, A2… B1), because a story is a sequence and a record has
  sides.
- A generic RSVP card → a perforated request slip with printed tick boxes and a "song to play" line; the thank-you
  is the radio presenter's *Shukriya!*
- Autoplaying a song → never; nothing on the page makes a sound.

## Reduced motion

`<MotionConfig reducedMotion="user">` for the RSVP swap; CSS for the rest: the record is already centred, the
sleeve simply fades away, the arm is placed (no swing), nothing spins (so the needle control is hidden), and the
names fade in without travel. Markup never branches on the preference.
