# Sweater — design notes

Template key `babyshower-knit`. Folder `knit-babyshower/`. Class prefix `kn-`. Baby shower, sortOrder 13 (Lullaby is 10).

## Concept

**Nani's knitting.** In almost every Indian family, the first thing made for a coming baby is a woollen
sweater. Nani knits it, months early, from wool bought at the corner shop, usually in a colour nobody asked
for and everybody keeps. This template is that sweater on the needles: a small sweater front grows row by row,
and the parents' initials are knitted into its chest in a second wool, the way a monogram goes into a
hand-knit.

The name is **Sweater**: plain and immediate in Indian English. "Swetar" is what families actually call it.
Alternatives were rejected: *Unn* (Hindi for wool) means nothing to non-Hindi speakers, and *Nani's Knitting*
is too long for a picker card.

## The one bold thing

**The sweater knits itself.** It is drawn from a real chart (`chart.ts`): 41 stitches by 38 rows, with ribbing
at the hem and cuffs, drooping sleeves, a scooped neck, a zigzag colourwork band at the hem and across the yoke,
and a 7-row monogram on the chest: *initial ♥ initial* for a pair, *♥ initial ♥* for one name, a lone heart when
an initial isn't a Latin capital (Devanagari names, for example).

1. **Cast-on (intro).** Only the four rows of ribbing are on the needle. The ball of wool sits beside them, with
   one line ("Something small is on Nani's needles") and one control ("Open the invitation", `data-wm-open`).
   Scrolling also opens it.
2. **Knitting.** Each row slides off the needle in turn (scaleX from the row's starting edge plus opacity,
   72 ms apart, alternating direction like back-and-forth knitting). The needle with the live stitches rides
   up the top edge of the work as it grows, and the working needle rocks against it. The initials appear as
   their rows are worked: nobody announces them. This takes about 2.7 s.
3. **Open.** The needles are put away, stuck in the ball of wool. Then the names, subtitle, date and place rise
   in (opacity plus 10px).

After that the page is still. The only other knitting on the page is a short row of nine V stitches under each
heading, which is the page's one divider.

### Knitted in, not typeset

A knit stitch is a V of two fat round-capped strokes, with a thin light line down the left leg and a dark line
down the right for the twist of the wool. Purl columns in the ribbing are short horizontal bumps. A darker gap
behind each row keeps the ground from showing through. A hand-knitted row is never even, so each stitch is
jittered a fraction, seeded by the site slug so server and browser agree.

The full names are not knitted. A 5×7 stitch alphabet can't hold "Venkataraghavan & Bhuvaneshwari" on a baby
sweater, and a real nani knits initials anyway. The names are set large in Fraunces right under the sweater.

### Performance

Every row is its own small HTML layer holding a thin SVG strip, so the reveal runs on the compositor. The
stitches are rasterised once and never repainted per frame. There are no filters, masks or blur, and only
`transform` and `opacity` animate (`will-change` is set only while knitting). The ground's knitted texture is a
static tiled data-URI of one V.

## Tokens

| Token | Sarson (mustard & cream) | Neel (indigo & oatmeal) | Geru (rust & sage) | Role |
| --- | --- | --- | --- | --- |
| ground | `#D9A03A` | `#24305A` | `#A9B897` | page wool |
| ground-deep | `#CC9230` | `#1C274C` | `#9DAD8A` | countdown band, photo placeholder |
| ink | `#3A2412` | `#F3EAD8` | `#20301E` | names, text (6.2:1 / 13:1 / 6.6:1) |
| ink-soft | `#4F3216` | `#CDC6D9` | `#33452F` | secondary text (≥4.9:1) |
| accent | `#6A1E0B` | `#E8B95A` | `#6E2510` | small coloured text: times, dates, the stitch dividers (≥5:1) |
| wool | `#F2E4C4` | `#D8C9AA` | `#B5532B` | the sweater and its ball |
| motif | `#9A3B1A` | `#33468C` | `#F1E3C6` | colourwork wool and its ball |
| needle | `#5B6870` aluminium | `#C9CED6` steel | `#7A4E26` bamboo | |

All three are real yarn-shop colours: haldi mustard, indigo, rust. No pastel nursery colours.

**Type**
- **Fraunces** for display, with the SOFT axis at 100 and weight ~600: a round, puffy old-style serif, the
  nearest a typeface gets to letters made of wool. Used for names, headings, numerals and the message.
- **Manrope** for text: plain and warm, and very legible at small sizes on a coloured ground.

**Layout.** Phone: the sweater first, with the names centred under it. Desktop (≥900px): the sweater on the left
and the names on the right, left-aligned, filling the first screen. Below the hero is one 40rem column of
left-aligned sections. The names are sized to fit: the longest word decides the size, using container units.

## Rejected defaults

- **Felt, pastel mint, blush and lavender nursery colours, clouds, moons, storks, rattles.** These are what
  Lullaby (the felt crib mobile) and every baby-shower template already do. Sweater uses real wool colours on
  a strong ground.
- **A cream page with a terracotta accent.** The cream is the sweater, not the page. The page is mustard,
  indigo or sage.
- **Typing the names in a script font "for warmth".** The warmth comes from the knitting. The type is a sturdy
  soft serif.
- **SVG turbulence or displacement filters for a wool texture.** Too slow on low-end phones. The texture comes
  from the stitch geometry.
- **Fade-up on every section and hover flourishes.** There is one orchestrated moment, then stillness.
- **Knitting the full names** (see above).

## Requirements checklist

- Server and client render the same thing: the chart is pure, the jitter is seeded, and the countdown is
  invisible until the clock is known.
- `skipIntro` starts at "open", with no animation. Pages with the hero hidden also start open.
- Reduced motion: `<MotionConfig reducedMotion="user">` for the RSVP swap. In CSS, the rows simply fade in
  quickly, the needles don't ride or rock, and the names fade without rising. The markup is the same either
  way.
- It looks finished with no photos, one event, a single name (*♥ I ♥*) and RSVP closed.
