# Akashvani — design notes

Template key `other-radio`, occasion OTHER ("Something else"). Any gathering: a retirement, a reunion, a puja,
a naming ceremony, a get-together, a party. The template never names the occasion; the owner's title does.
Class prefix `rd-`.

## Name

**Akashvani**, "a voice from the sky": the old Hindi word for a radio broadcast, the voice that came out of the
cabinet in the hall. It names the moment (an announcement comes through) rather than the object. No broadcaster's
logo, call sign or jingle is used; the dial carries only city names, as every set of the period did.

## Concept

**The family's old wooden valve radio.** A 1950s table set in the Murphy / Philips manner: a cabinet with
rounded shoulders, speaker cloth behind a fretwork of five arches, a brass nameplate (the host's initials), a
glass tuning dial with Indian stations on the top row and the short-wave world below, a magic-eye tuning
indicator, two knobs.

The guest presses the power knob and the set comes on the way those sets did: slowly. The valves warm, the dial
lamp comes up in uneven steps, the needle sweeps across the stations, swings back, overshoots, wobbles and
settles on the owner's station (the first event's name, printed on the glass in the needle's red), the magic
eye closes, and the announcement comes through line by line:

1. "An important announcement" (with a small red on-air dot)
2. "Sudha & Kiran Rao invite you to" — derived from the hosts; "You are invited to" without them
3. The owner's title (and subtitle)
4. The first event's day, time and place

There is never any sound. The page below is a quiet printed programme: the hosts' note, "On air in" (days,
hours, minutes, no ticking seconds), the programme (time column like a radio listing), from the archives,
snapshots, the reply form ("Message received"), compliments, contacts, "Stay tuned".

Different from Diya (lamps lit around a courtyard rangoli) and from Gramophone (`anniversary-gramophone`, a
record on a turntable: no record, arm, sleeve or track list here; the object is the receiver and its dial).

## The one bold thing — switch-on

- Off: the dial glass sits in the dark (`.rd-dim` over it), the needle at the far left, the eye dark green, a
  faint ring breathing around the power knob, "Switch on the radio" under the set. The knob is a real
  `<button data-wm-open>` with a generous hit area. The page is inert and scroll-locked.
- Tap: the power knob turns (rotate, 260 ms ease-out). 0–1400 ms the lamp warms: `.rd-lamp` (a radial gradient
  in the palette's lamp colour) and the halo behind the set fade in through an uneven opacity keyframe; the dim
  layer fades out in step. The eye glows green from 700 ms.
- 650–3150 ms: the needle (WAAPI, `translateX` of a full-width run, so a percentage is a fraction of the dial)
  sweeps to 0.93, back past the rest, overshoots by 0.03, wobbles by 0.012 and stops. The tuning knob turns in
  step with it (same keyframes as rotation).
- Settled: the station name brightens, the eye's dark wedge narrows (crossfade), and the four announcement lines
  come in 150 ms apart (opacity + 8 px rise, CSS transitions keyed off `data-tuned`). 900 ms later the page
  unlocks; a keyboard user lands on the announcement.
- A second tap during the sequence shows everything at once. `skipIntro` (and a repeat visit in the same
  session) renders the set already on, nothing animating.
- Reduced motion: no sweep; the needle is simply at its station, lamp and lines fade (Motion's
  `reducedMotion="user"` for the RSVP, CSS media block for the rest). Markup never branches on it.

Animation is transform and opacity only. The glow is an opacity layer, never `filter`.

## Tokens

Type: **Federo** (display) — 1930s deco capitals with real weight, the lettering on a dial glass and a brand
plate; used for the title, headings, dial printing, times and numerals. **Mulish** (text) — open and plain,
readable at small sizes. (Pool also offered Poiret One — too thin for names at phone size — and Josefin Sans —
small x-height for body text.)

Palettes (config.ts):

| key | page | text | accent | cabinet |
| --- | --- | --- | --- | --- |
| `teak` Teak & cream dial (default) | #E9DAB6 | #2E1C0E | #8A1D15 | teak #6B3A1C with grain, dark knobs |
| `bakelite` Bakelite maroon | #3A1013 | #F6E8D2 | #EDB04A | maroon #74222A, ivory fret and knobs |
| `transistor` Transistor two-tone | #DCE9E2 | #132A27 | #9A2A1B | teal #2F6E68 over ivory band, chrome fret |

Accent is the only small coloured text; each passes 4.5:1 on its page and raised band.

Layout: phone — the set centred at the top (88vw), the announcement centred below. Desktop — the set right-aligned
in the left column, the announcement left-aligned on the right. Page below: one 40rem column, left-aligned,
headings followed by a short stretch of dial scale (the only ornament), the countdown on a raised band.

## Rules kept

- Sizing: the title steps xl/lg/md/sm by its longest word and length; "Venkataraghavan & Bhuvaneshwari" fits at
  390 px. The station label is the first event's name when ≤ 15 characters (squeezed with `textLength` past 10),
  else the title, else "Our station"; top-row cities within 0.2 of it are left off. The needle starts below the
  top row so the station stays readable under it.
- The needle's rest is seeded per site (0.58–0.72), so it is the same on server and client.
- No photos, one event, a single name, RSVP closed: the hero needs none of them; every section is optional.

## Rejected defaults

- An envelope / card gate laid over the page — the radio *is* the hero and stays as the hero.
- A glowing `filter: blur()` lamp or `box-shadow` animation — an opacity layer is cheaper and reads the same.
- Sound waves, an equaliser, "ON AIR" neon or a microphone — modern broadcast clichés, not a family set.
- Seconds ticking in the countdown — the page is quiet once the radio is on.
- All-caps tracked labels and numbered sections.
