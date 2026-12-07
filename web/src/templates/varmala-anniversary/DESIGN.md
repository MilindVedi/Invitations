# Varmala — design notes

Template key `anniversary-varmala`, occasion ANNIVERSARY. Class prefix `vm-`.

## Concept

**Renewing the vows.** At a 25th or 50th anniversary many Indian couples exchange garlands again, usually at a
party their children throw for them. The invitation is that moment. The couple's two names stand side by side, as
the two people. Each name wears a fresh varmala: a closed loop of real flowers with a short flat arc behind the
nape, sides falling past the shoulders, a deep front drop, and a phundna (tassel) of flowers and beads at the point.

The rest of the page is a family celebration, festive but grown-up: the children's note, a large
"with best compliments from" band (on an Indian family card that is the line everyone reads for their own name),
the day's programme (puja, varmala, dinner) hung on a thread, the years so far, then and now photos, and the reply.

Flowers are the only ornament. No envelope, tilework, brocade, kolam line, arches or gold foil. The garlands are
built from many small SVG flower units (garland.ts lays them out, flowers.tsx draws them):

- **Genda** (marigold): a scalloped rim with two rings of florets that get lighter towards the centre.
- **Gulab** (rose): a cup of petals round a tight spiral.
- **Rajnigandha**: five white tubular buds round a green calyx, edged so they still show on a pale ground.
- **Leaf**: a narrow almond with a midrib, poking out of the strand.

Flowers sit about one pitch apart in two loose rows (a little in, a little out), with seeded rotation and scale, so
the strand has the lumpy texture of a real one. The back arc is smaller and shaded (it is behind the neck).
A garland is a stringing pattern such as `mmmmmmrmmmmmml` (six marigolds, a rose, six marigolds, a leaf), repeated
round the loop.

## The one bold thing: the exchange

1. *Closed.* The names stand bare. Each garland is parked at the far edge of the screen, held by the *other*
   person: just its side shows, lifted a little and tilted. Under the names is one control, "Exchange the garlands"
   (`data-wm-open`).
2. *Exchanging.* The first name's garland comes in from the right and the second's from the left, 260ms apart,
   so they cross in the middle. It reads as the two garlands being exchanged. Each garland travels on a
   near-critical spring (it arrives with about a 1% overshoot). On a separate nested element it swings about the
   nape on an underdamped spring: it trails while moving, swings past rest as it slows, and settles after a
   couple of swings.
3. *Open.* Still. Nothing else moves on its own.

The springs are real physics (springs.ts samples a damped oscillator) emitted as CSS `linear()` easing curves on
plain `transform` transitions. They run on the compositor, they can be interrupted, and the closed state renders
on the server with no JavaScript. The closed positions are calc() from the viewport (`50vw`), the person's
distance from the centre line (`--vm-d`) and how much should peek (`--vm-peek`), so the garlands park at the
screen edges at any width. The button's slot keeps its height after the tap, so the names never jump. Scrolling
past the hero without tapping opens it too (stage.tsx).

Reduced motion: no travel or swing. The garlands fade in where they rest (CSS block at the end of varmala.css).
`<MotionConfig reducedMotion="user">` covers the RSVP swap.

## Tokens

| Token | Suvarna (default) | Role |
| --- | --- | --- |
| ground | `#6B1322` | sindoor red page |
| ground-deep | `#5A0E1B` | compliments band, fields |
| ink / ink-soft | `#FBF0DC` / `#E9CDB4` | text (12.3:1 / 8.0:1) |
| accent | `#EBC46C` | lead line, dates, times, headings' small text (7.3:1), primary button |
| rule | accent at 42% | hairlines, the thread |
| flowers | marigold, rose, bud, leaf triads | garlands, ladis, knots |

Palettes (`content.theme.palette`):

- `suvarna`: golden jubilee. Rajnigandha and yellow genda on sindoor red, gold beads.
- `genda`: orange marigold and red rose on deep leaf green.
- `chandi`: silver jubilee. Pink rose and white rajnigandha on a pale silver ground, plum ink, rose-wine accent,
  silver beads.

Small text contrast was checked in every palette: ink-soft and accent are at least 5.5:1 on both ground and
ground-deep.

**Type**

- *Kurale*: names, headings, times, countdown figures. A soft, calligraphic book serif with Devanagari, close to
  the lettering on a printed family card without being a script. Only one weight, used at size.
- *Palanquin*: everything that is read. A humanist sans, also drawn for Devanagari.

## Layout

```
      ॥ invocation ॥
   The golden jubilee of          ← from hero.milestone (25 silver, 40 ruby, 50 golden, 60 diamond, else "N years of")
  (  Harshad  )  &  (  Kusum  )   ← each name on its loop's widest line; both share one size (the longer sets it)
     \      /         \     /
       \__/  ✿          \_/ ✿     ← phundna
   subtitle · date · place
     [Exchange the garlands]
```

- One centred column (36rem). The programme and the story hang left-aligned on a vertical thread with a flower
  at each knot, so they read as one string of moments.
- Cover: an oval, the shape of a studio portrait on a family's wall.
- Ladi (a short drooping string of the same flowers) is the only divider, above each heading.
- Names fit their loop: font size is `100cqi / (len × 0.72)` of the name box, clamped from 1rem, so
  "Venkataraghavan & Bhuvaneshwari" fits at 390px. A single name or title gets one wider loop.

## Rejected defaults

- An envelope or curtain opening: the garlands *are* the opening, and the hero stays as the top of the page.
- Petal shower after the exchange (Jharokha does pushp varsha). One moment only.
- Gold gradient text and foil. Gold appears only as flowers and beads.
- A giant "50" with a small label. The jubilee is said in words above the names.
- Fade-up on every section: everything below the hero is still.
- A marigold toran across the top (Toran and Diya use it): these garlands are worn loops, not hangings.
