# Neon Night: design notes

Template key `birthday-neon`, occasion BIRTHDAY, CSS prefix `nn-`.

## Concept

**A custom neon sign made for one birthday, mounted on the wall of the party.** It's the decoration every
milestone party in Mumbai, Delhi or Bengaluru orders now: a name and a number bent in neon on a clear acrylic
backboard, held off the wall by four chrome standoffs, with a thin black cable running down to an ordinary
Indian modular switch (down is on). Someone has stuck a strip of masking tape under it and written "sign" on it.

Everything on the page is a real object on that wall:

- **The wall** is painted brick in a deep, saturated colour (plum, indigo or raw terracotta). It's never black.
  When the sign is on, its light falls on the brickwork: the bricks near the sign light up and the mortar joints
  show, and the light fades with distance.
- **The sign** is glass tube. Unlit, it's pale milky glass that you can still read. Lit, it has a white-hot
  core inside a coloured tube and a soft halo. The name is a single tube. The big number is **double-line**, two
  parallel tubes tracing the outline of each digit, the way large neon numerals are actually bent.
- **The flyers** (events) are wheat-pasted posters on fluorescent paper with deckled edges. The dress code is a
  die-cut sticker slapped on at an angle.
- **The guest list** (RSVP) is the door list on a black clipboard: a ruled register page with a red margin.
  You write your name on it, and the thank-you puts a highlighter stroke through your name.
- **Snapshots** (gallery) are prints pegged to a string of warm fairy lights, a staple of Indian birthday
  decoration.

## The one bold thing

**The sign powers on.** The page opens on a dark wall and an unlit sign. After a beat (or as soon as the guest
flips the switch, which is a real `<button>` toggle) the tubes strike one by one in a scripted, deterministic
sequence. The name catches first with a stutter. The number struggles, hums at half brightness, then catches. The
two sparkles ping on last. The wall lights up with them because the wash uses the same keyframes. After about
1.8s it all holds steady, and nothing on the page moves again unless the guest does something. The switch stays
live: off kills the tubes instantly with a short afterglow, and on runs the strike again.

After that, it's calm. The rest of the page is laid out like an art-directed party flyer, with no fade-up
sections. The only later motion responds to the guest: digits re-strike as the countdown ticks, the RSVP tick
and highlighter, and the thank-you swap.

## Pass 1: tokens

| Token | Hot pink (default) | Role |
| --- | --- | --- |
| wall | `#5C1F47` | brick face where the sign lights it |
| wallDim | `#3A1230` | ambient wall, behind all body text |
| wallDeep | `#1F0819` | shadows, clipboard |
| tubeA | `#FF4FA0` | name tube, stickers, highlighter |
| tubeB | `#FFB23E` | number tube, readout days |
| paper | `#FFC468` | flyer paper (alt `#FF9BC8`) |
| list | `#FFF7EE` | guest-list paper |
| text | `#FCE8F1` | type on the wall |

Other palettes: **Electric** (violet and cyan tubes on indigo brick, lilac and cyan flyers) and **Sunset** (rose
and orange tubes on raw terracotta brick with lighter mortar, apricot and rose flyers).

**Type:**
- *Tilt Neon* (one weight, rounded monoline, drawn to imitate bent tube) for the sign, the countdown readout,
  section headings, poster titles and the guest's name on the list. At display size it looks like neon even
  when it isn't lit.
- *Outfit* (geometric, variable weight) for everything you read: 17px base, a major-third scale
  (17 / 21 / 26.5 / 33 / 41.5), weight 300 for the big message and 600 for venues and names.

Sign type is sized in container units of the backboard (`cqi`) from the name's length (see `model.ts`), so
"Rhea" fills the board and "Anantharamakrishnan Venkataraghavan" breaks onto two lines and still fits.

## Pass 1: layout

```
 HERO (100svh, brick wall, centred sign)            FLYER (left-aligned column, 40rem max)
 ┌───────────────────────────────┐                 cover print, taped   message (big, light)
 │ ●                           ● │                                     Hosted by …
 │            Rhea               │                 ── neon readout on a small backboard ──
 │        ╔══╗ ╔══╗          ✧   │                    41 days  06:12:09
 │        ║3 ║ ║0 ║              │                 wheat-pasted flyer per event (rotated ±1°)
 │ ●      ╚══╝ ╚══╝            ● │                    9  Saturday / January / 8 pm – 1 am
 └──────────────────────────┬────┘                    venue ▸ sticker ▸ Directions / Calendar
  subtitle                  ╰─[▣] switch            chapters: outline numeral │ taped print, text
  Saturday, 9 January        tape "sign"            fairy-light string with pegged prints →
  8:00 pm at Skyline Social                         the door list on a clipboard
                                                    with best compliments from (names, set like Hosted by)
                                                    questions · closing line · Made with WelcomeMe
```

The sign is centred, because it's a sign. Everything you read is **left-aligned**, the way a flyer sets
information to be scanned. The hero's bottom zone is asymmetric: the info block sits on the left and the
switch hangs on its cable on the right.

## Pass 2: review against generic defaults (and what changed)

1. *"Neon sign on a brick wall"* is a stock-photo trope. **Changed:** it's now a specific object, the LED-neon-on-
   acrylic custom sign that Indian party decorators actually make, with standoffs, a cable, an Indian rocker
   switch where down is on, and a masking-tape label. The brick is painted in a deep colour, not loft-style red
   brick (Sunset keeps raw terracotta on purpose, with lighter mortar).
2. *The CodePen neon-text effect* (white text, pink text-shadow, infinite flicker) is the default way to do this.
   **Changed:** the glass is visible before it's lit, the numerals are double-line outlines rather than a fat
   glow, the flicker plays once as a scripted ignition and never loops, and the light lands on the wall.
3. *Near-black with one acid accent* (generic dark mode). **Changed:** the wall is always a saturated colour.
   There are two warm tube colours plus fluorescent paper. The only near-black is the clipboard.
4. *Four boxed countdown tiles.* **Changed:** a small second neon on its own backboard. Days are big, h:m:s are
   small, there are no boxes, and a digit re-strikes when it changes.
5. *Identical rounded cards.* **Changed:** every container is a different material: acrylic (16px radius,
   standoffs), deckled poster paper (no radius, rotated), a die-cut sticker (white keyline), a print (white
   border), a register page on a clipboard.
6. *Template chrome.* Dropped: no tracked all-caps eyebrows, no "A · B · C" meta strings (dates and venues go on
   separate lines), no arrows on links, no mono labels. Numbering appears only on story chapters, which really
   are a sequence. The heading is worked out from the content ("Thirty years in three chapters"), with "The
   story so far" as the fallback.
7. *Scrapbook overload* (tape, stickers, pegs everywhere). Cut back: tape only on prints, one sticker per
   flyer, pegs only in the gallery, and neon glow in exactly three places (the sign, the readout and the
   closing line).

## Motion

- Ignition is CSS keyframes (`nn-strike-a/b/c`, `nn-strike-wall`) on opacity only, chosen per element through
  `--strike`, all on one 3s clock so the sequence is identical everywhere. State lives in
  `data-nn-power` on the hero: `dark` (waiting), `on` (striking), `lit` (already seen this session, no strike)
  and `off` (switched off by the guest). Remembered per slug in sessionStorage, read via useSyncExternalStore.
- Easing: `cubic-bezier(0.23,1,0.32,1)` for anything entering, `cubic-bezier(0.77,0,0.175,1)` for movement.
  Buttons scale to 0.97 on `:active`.
- **Reduced motion:** no strike. The sign is lit from the first paint and fades in when switched. Digits don't
  re-strike, the highlighter appears without a sweep, and every piece of content is visible. This is handled by
  MotionConfig `reducedMotion="user"` plus a media query in `neon.css`, never by branching markup on
  `useReducedMotion()`.
- No gate: the page is never blocked, so there's no inert content and no scroll lock. `<noscript>` shows the
  sign lit.

## Lessons from building it

- `-webkit-text-stroke` on Tilt Neon makes a convincing double-line tube because the font's contours don't
  overlap in the digits. Glow on stroked text needs `filter: drop-shadow`, because text-shadow follows the
  (transparent) fill.
- The wall reacts to light because it has two brick tiles, a dim base and a lit copy. The lit copy is masked to a
  radial pool and its opacity runs on the same strike keyframes as the tubes.
