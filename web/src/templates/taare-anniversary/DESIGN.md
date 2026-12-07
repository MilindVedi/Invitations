# Taare: design notes

Template key `anniversary-taare`, occasion ANNIVERSARY, CSS prefix `ta-`. (The brief asked for `tr-`, but
`toran-housewarming` already uses `tr-` and all template CSS is global, so this template uses `ta-`.)

## Concept

**The sky on the night we married.** A printed star chart, a planisphere plate from an atlas, made for one
couple. It's for younger couples marking a 1st, 5th or 10th anniversary, when the invitation can be a little
romantic and a little nerdy. Everything on the page belongs to the vocabulary of a printed chart and an
observatory:

- **The plate**: a circular chart with a degree ring, a month ring (the evening's date is marked with a small
  pointer), a fine graticule (declination circles, hour lines) and a dashed ecliptic. The sky inside is seeded
  from the site's slug, so every invitation has its own sky and it is the same on server and client.
- **The constellation**: the couple's two initials drawn as a constellation, with stars where a pen would turn.
  Between them is the one bright star, drawn with diffraction spikes, which joins the two letters. Initials
  that aren't A–Z (Devanagari names, for example) get a heart. A single name gets one larger letter.
- **The caption**: an atlas plate legend instead of the "City · lat · long" chrome. The plate title is "Plate V,
  the sky over Jaipur" (the plate number is the years married, in Roman numerals). Under it is a small ruled
  table: *Lat.* 26° 55′ N / *Long.* 75° 47′ E / *Epoch* (date and time) / *Site* (venue). The coordinates come
  from a city table in config.ts, matched against the first event's address. Unknown places print without
  coordinates.
- **The story** waxes like the moon: one moon per moment, from a crescent to full at the last.
- **Events** are observing notes in a log book: a double-ruled card with italic *Date / Time / Where / Dress /
  Notes* labels and dotted rules.
- **Photos** are plates mounted with a narrow margin.

## The one bold thing

Tap "Connect the stars" (`data-wm-open`). The initials' stars are already in the sky, dim, as ordinary stars.
A pen joins them one line at a time at a single pace: each line starts 150 ms after the previous one and takes
340 ms. Each star brightens with a small overshoot as its line arrives. The last line lands, the joining star
flares, its spikes turn in, and the names rise into place under the chart. After about 4 seconds nothing moves
again. Scrolling past the closed chart starts the drawing, so nobody is left with hidden names.

Lines are SVG rects scaled from 0 along their own direction (`transform-box: fill-box; transform-origin: 0
50%`), so the drawing animates transform and opacity only. Lines stop short of each star, which is the classic
chart look. On first load the field stars come out once (an opacity fade with seeded delays). There's no
looping twinkle.

Reduced motion: the pen and the flare become fades at the same times. skipIntro: the page starts at `open`
with no animation at all.

## Tokens

| Token | Midnight | Dusk | Chart (printed) | Role |
| --- | --- | --- | --- | --- |
| sky | `#131A3A` | `#2A1C48` | `#EEE8D8` | page |
| sky-deep | `#0C1129` | `#1C1233` | `#E3DBC6` | chart rings, moon shadow, plate mounts |
| sky-lit | `#1C2550` | `#382760` | `#F7F2E6` | the chart's field |
| grid | `#8D97CC` | `#B29BD6` | `#23336B` | graticule and rules, used at 26–60% |
| ink | `#F3EAD3` | `#F8EADF` | `#17244F` | text |
| ink-soft | `#BDB9D3` | `#D3C4DD` | `#45507A` | secondary text, labels |
| star | `#F4C66A` | `#F6B77C` | `#17244F` | bright stars, primary button |
| rose | `#EBA59B` | `#F08FA0` | `#A02C48` | warm stars, date pointer, ecliptic; the accent text on paper |
| line | = star | = star | `#A02C48` | the constellation |

Contrast (small text on sky): ink-soft on midnight is about 8.7:1 and on dusk about 8:1. On chart, ink-soft is
6.4:1 and the rose accent 6.1:1. Coordinates are set in ink at 1.02rem, never in the accent colour.

**Type**

- *IM Fell English*: the Fell types, from the era of Flamsteed's star atlas. Used for names, headings, the plate
  title and every italic label (legend, log, form, moon dates, units). The rough, inky edges make it read as
  printed.
- *Alegreya Sans*: a humanist sans that is crisp at small sizes on a dark ground. Used for body text and the
  coordinates (tabular lining figures).

Names size to their box: `min(max, 100cqi / (longest word × 0.5))`, stacked with an italic ampersand.
"Venkataraghavan & Bhuvaneshwari" fits at 390px.

## Rejected defaults

- **Dark page with one neon accent** (the generic night look, and Neon Night's territory): the palette is ink
  indigo with a *warm* star family (gold, cream, rose), and the page is a printed object. It has rings, ticks
  and a graticule, not glow, and there's no `text-shadow` or blur glow anywhere.
- **Silver Screen's theatre** (velvet, brass, bulbs, lit-up drama): Taare is quiet and graphic, a single plate
  and hairlines.
- **The middle-dot caption** "Jaipur · 26.91° N, 75.79° E": replaced by an atlas legend table with degrees and
  minutes in primes.
- **All-caps tracked labels**: labels are Fell italics, as on old charts.
- **Constant twinkling or drifting stars**: the sky comes out once and then holds still.
- **Numbered 01/02/03 for the story**: the moon's phases carry the sequence.
- **A cream page with a terracotta accent** for the light palette: the paper is a cooler grey-cream, the ink is
  navy and the second ink is a deep crimson-rose, like a two-colour printed atlas.
