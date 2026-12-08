# Patang — design notes

Occasion: OTHER ("Something else"), for any get-together: a Sankranti or Uttarayan party, a reunion, a retirement, a graduation, a terrace lunch. Key `other-patang`.

## Concept

A rooftop kite afternoon. The hero is a wide sky over the flat roofs of an old city. Our own whitewashed parapet runs along the bottom with a charkhi (spool) standing on it. A tissue-paper patang leans against the wall. The guest taps **Fly the kite** and the kite lifts off on its manja (kite string). It climbs in gusts, tugs back, climbs again and settles high in the sky, where it sways a little. The hosts' initials are painted across the kite: both initials of a couple entered as one host ("Nirav & Hetal Desai" → N&H), else the first two hosts, else the one host. With no hosts it shows the title's first letter.

Everything below the hero is quiet sky: left-aligned sections, each opened by a small charkhi on its side with a length of manja unwinding to the right. The page ends with a small kite still flying.

Different from its siblings. Diya is lamps lit one by one in a dark courtyard. The others are an inland letter, a railway card ticket and a valve radio. Balloon Pop is a birthday template that pops balloons. Patang is daylight, open air and wind, and nothing pops.

## The signature moment (sky.tsx)

- The flight is a spring simulation, run once on the tap. Five gusts in `config.ts` → `FLIGHT` retarget the kite: how far up it is, how far it drifts sideways and how far it tilts. Under-damped springs carry it between the gusts: translation k=42/c=7.2, tilt and scale k=70/c=6.5. The sampled path, about 3 s, plays as Web Animations keyframes, so only `transform` animates and it runs on the compositor. The last frame is exactly the CSS "open" pose, so handing over to CSS never jumps.
- On a phone the string is bowed by the wind: it leaves the charkhi at the right edge (94%) and rises up the right margin. The hero text stops 2.25rem short of that margin (`--pt-measure`), so the string never crosses the type. On desktop it hangs in a natural sag (two paths, one shown per breakpoint, same box).
- The manja is one fixed sagging curve in a 100×100 box with its origin on the charkhi. A `scale()` stretches the box so its far corner meets the kite's bridle (the point where the string is tied). Keyframes for the string come from the same samples, so the string stays tied on all the way up. The kite pivots on its bridle (`transform-origin: 50% 38%`), so tilting it or swaying it never moves the tie point.
- The resting pose is measured from the layout: just left of the charkhi, with the lower half hidden behind the parapet. The result goes into `--pt-rx` / `--pt-ry`. CSS `calc()` fallbacks put the kite there on the server render too.
- Stages are `closed`, `flying` and `open`, held in `data-pt-stage` on the hero. `skipIntro`, and pages with the hero section hidden, start at `open`. The intro button carries `data-wm-open`. Scrolling past a fifth of the screen also flies the kite. The button's wrapper keeps its height after the button goes, so the hero never reflows mid-flight.
- Reduced motion: `<MotionConfig reducedMotion="user">` covers the RSVP swap. The kite skips the simulation (a matchMedia check in the click handler, so the markup never changes), fades in at the top and does not sway (patang.css).

## Tokens

| Token | Noon sky (`uttarayan`) | Dusk orange (`sandhya`) | Monsoon (`varsha`) |
| --- | --- | --- | --- |
| sky top → low | #86C6E4 → #DCEFF7 | #EE8448 → #FFDDB0 | #8EA59A → #D6E0D6 |
| page | #E6F3F8 | #FCE9D2 | #E3E9E2 |
| ink / ink-soft | #0E2A3F / #36556A | #36112D / #653449 | #18261F / #40534A |
| accent (small text) | #A3134C | #8A2311 | #952A1D |
| kite paper / cap | #E8287A / #FFC93C | #5B2A86 / #2FA36B | #D9412B / #F3EEDF |
| manja | #C21F4A | #3E1736 | #2B3A33 |

Contrast: ink-soft and the accent pass 4.5:1 on the page and on the field fills in every palette. The kicker and the invocation sit high in the sky, where the gradient is deepest, so they use full ink instead (at least 6:1).

Type: **Baloo Bhai 2** for display: round lettering like a kite shop's hand-painted signboard. It covers Latin and Gujarati, so a Gujarati invocation such as શુભ ઉત્તરાયણ renders natively. **Signika** is the text face, a calm humanist sans that stays crisp on a bright sky. The title is sized from its longest word (`--len`), so a pair like "Venkataraghavan & Bhuvaneshwari" fits a 390px phone. Long titles get a lower size ceiling.

Class prefix `pt-`. All CSS is in `@layer components`.

## Rejected defaults

- A centred hero and a cream card. The sky is the page, and the text sits left-aligned under the kite like a note pinned below it.
- A kite that loops on a keyframe while the page loads. The kite rests until the guest asks, flies once, then only sways.
- Drawing the string by animating a path (`d` or stroke-dashoffset). Scaling one box with transforms keeps the string tied to the kite at compositor speed.
- Festival-only copy. Every word the template says works for a reunion or a retirement too ("Fly the kite", "When and where", "Do come. It won’t be the same without you."). Uttarayan appears only in the demo content.
- Fade-up entrances on every section. The kite is the one moment; the sections are still.
