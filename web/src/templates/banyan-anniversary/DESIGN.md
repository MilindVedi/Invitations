# Banyan — design notes

Template key `anniversary-banyan`. Anniversary invitation. Class prefix `by-`.

## Concept

**A marriage as a tree that grew.** The hero is the cut face of a trunk: warm wood, a rough bark rim, the pale
sapwood under it and a couple of drying checks. At its heart the couple's initials are carved inside a heart, the
way lovers carve them into bark. The rings around that carving are the years since. The banyan is India's tree of
shelter, the one a village gathers under, so the rest of the page is calm and botanical. Events are pressed leaves
taped to herbarium sheets. Story moments are marked by small twig cross-sections that gain a ring each time. Section
breaks are a banyan bough with aerial roots hanging from it.

## The one bold thing

Tap "Open the invitation" and the trunk grows. One growth ring for every year comes out from the pith, each one
scaling out from under the ring before it. Wide young years go first, then the narrower later ones. Then the bark
closes round them, the checks open, the shadow settles, and the names rise. It takes about 2.1 s whatever the
number of years. After that nothing moves on its own. Motion only answers the guest (button press, RSVP swap).

The rings are generated (`geometry.ts`), never drawn by hand or loaded as an image. They are seeded by the slug, so
server and browser draw the same tree and every invitation gets its own. The pith sits off-centre, three slow lobes
are shared by every ring, each ring has its own small jitter, widths narrow with age, and a dry year now and then
leaves a tight ring. The sapwood is the outer fifth. The viewBox is fitted round the bark, so a 5-year tree and a
60-year tree fill the same disc (the 5-year one just has wider rings).

**Ring count.** `model.ts → yearsFrom()` reads `hero.milestone` (or the first number in the title, via the kit),
then "25 years"/"40th" in the subtitle, then jubilee words (silver 25, pearl 30, coral 35, ruby 40, sapphire 45,
golden 50, emerald 55, diamond 60, platinum 70). Only then does the hero say "Forty rings, one for every year".
Otherwise it draws a quiet 22 rings and never prints a number.

## Tokens

| Token | Teak | Sheesham | Birch | Role |
| --- | --- | --- | --- | --- |
| page | `#EFE5D2` | `#28190F` | `#ECEEE4` | background |
| page-deep | `#E4D5BA` | `#201309` | `#DFE4D3` | countdown band |
| sheet | `#F7F0E2` | `#33231A` | `#F7F8F2` | herbarium sheets, photo mounts |
| ink / ink-soft | `#32221A` / `#5E4A3B` | `#F2E4CE` / `#CDB79C` | `#212E1B` / `#4A5741` | text |
| leaf | `#3F5E24` | `#B4CB8A` | `#405E28` | leaves, small labels, primary button, focus |
| line | `#B79B78` | `#6E5442` | `#A9B39A` | hairlines, the bough and roots |

Wood per palette (`config.ts → Wood`): heartwood, two earlywood tones, latewood, sapwood pair, bark, bark edge,
bark marks (radial fissures for teak and sheesham, horizontal lenticels for birch), cambium, the three carving
layers (shadowed lip, lit lip, cut floor) and checks.

Contrast was measured on page, page-deep and sheet. The lowest pair is teak leaf on page-deep at 5.1:1. Everything
else is 5.7:1 or higher, so small leaf-coloured text passes AA in all three palettes.

**Type.** *Alegreya*: a calligraphic book face with the warmth of an old field guide. It sets the names, headings,
paragraphs, the carved initials (800) and the italics (subtitle, ampersand, quiet lines). *Alegreya Sans* is its
humanist sibling, used for small working text (times, labels, buttons, roles). Names size themselves to their box
(`--len` and container units), so "Venkataraghavan & Bhuvaneshwari" fits at 390 px.

**Layout.** On phones there is one centred column: the disc, then the names, then the sections in a 40rem column.
From 1024 px the hero splits into the disc on the left (up to 36rem) and the names on the right, set left. The body
column below stays centred.

## Rejected defaults

- A static tree-ring illustration or a photo of a log. The rings have to grow and differ per couple.
- Perfect concentric circles. They read as a target, or as Anguthi's rings and Bandhani's dot medallion.
  Irregularity, the bark, sapwood and checks are what make it wood.
- A big "40" numeral. The years are shown as rings. A number in words appears only when it is real.
- Gold-foil "ruby/golden jubilee" styling. That is Silver Screen's register (brass, velvet, marquee), not this one.
- Leaf confetti, falling leaves and parallax. One moment only.
- A tree silhouette with branches spelling the family. Too literal, and it fights the cross-section.

## Requirements checklist

- `skipIntro` and pages without a hero start at `data-by-stage="open"`. The intro button carries `data-wm-open`.
  Scrolling past the closed hero opens it. `<noscript>` shows everything.
- Reduced motion: `<MotionConfig reducedMotion="user">` plus a CSS block that turns growth into a short fade. The
  markup never branches.
- Only transform and opacity animate. Rings use `transform-box: view-box` with origin `0 0`, which is the pith.
- It looks finished with no photos, one event, a single name (one larger initial in the heart), RSVP closed, and
  any number of years from 1 to 90.
