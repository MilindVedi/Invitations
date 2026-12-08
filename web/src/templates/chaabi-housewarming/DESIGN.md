# Chaabi — housewarming

## Concept

The keys to the new home. The moment a family remembers about moving in is
not the door; it is the first time the key is theirs. So the invitation is a
close-up: an old Indian brass padlock hanging from an iron hasp on painted
planks, its key just under it, a stamped key-tag on a split ring.

The guest taps, and the one signature moment plays:

1. the key slides up into the keyway boss under the lock (560 ms, strong ease-out);
2. it turns a quarter, then another quarter: two clicks, each a stiff spring
   with ~12% overshoot, and the whole lock gives a little at each click;
3. the shackle springs up and the body drops on the hasp (spring, ~25%
   overshoot), the shackle's short leg and its notch now showing;
4. the tag, already turned edge-on with the key, keeps swinging round on its
   ring (loose spring, ~30% overshoot) to show its back: the family's names
   punched into the brass, with one glint of light across them;
5. the subtitle, the date and the place arrive under the tag.

Everything else on the page is quiet: one painted colour, one display serif,
event cards cut as key-tags (punched hole, ring through it). Copy says
"home", "key", "come over" — never a ritual name — so it reads equally for a
griha pravesh, a first owned flat or a plain housewarming party.

Clearly not Toran (the other housewarming): no door opens, no threshold, no
interior. The drama is a hand-sized object in close-up.

## Tokens

Palettes (config.ts), each painted wood + a metal:

| key | label | wood / wall | metal | tag ink |
| --- | --- | --- | --- | --- |
| peetal | Brass on teal | #1E5B57 / #183F3C | brass #F6DE9C → #4E380F | #33240A |
| genda | Steel on marigold | #E39B26 / #F6E6C0 | steel #F4F6F7 → #373D42 | #1F2427 |
| neel | Antique brass on indigo | #2A3A70 / #1C2750 | antique #E6C783 → #3A2A12 | #2A1D07 |

Small coloured text (`accent`) is checked against the wall: peetal #E2BE6A on
#183F3C ≈ 6.5:1, genda #8E3F0B on #F6E6C0 ≈ 5.9:1, neel #DDB972 on #1C2750
≈ 7.7:1. Genda's hero text is dark ink on marigold (≈ 6.6:1), not cream.

Type (fonts.ts):
- **DM Serif Display** — headings, the subtitle, the message, the closing.
- **Familjen Grotesk** — reading text, and the capitals punched into the tags
  (uppercase only there: it is the object's vernacular, a letter-punch set).

Motion: the springs are real damped springs sampled into CSS `linear()`
easings (config.ts `spring()`), so they overshoot and settle without JS
animation. Timing lives in `TIMING` and reaches the CSS as custom properties.

Geometry: the scene is drawn in `em` on the lock's 200-unit grid (1 unit =
1/16 em) and scaled by one font-size on `.ck-stagewrap`
(`min(4.1vw, 2svh)`), so the lock, key, ring and tag always line up.

The tag is a fixed size; `fitTag()` in model.ts sizes the punched letters in
container units so the longest line fits across and all lines fit down
("Venkataraghavan & Bhuvaneshwari" fits at 390 px).

## Mechanics

- `stage.tsx` publishes `data-ck-stage` = closed / opening / open on the root.
  Final transforms are declared for opening *and* open; the keyframes run only
  during opening and only under `prefers-reduced-motion: no-preference`. So
  reduced motion gets the final state with a fade, and markup never branches.
- 3D chain: `.ck-rig` (perspective) → `.ck-turn-1` → `.ck-turn-2` (45° each)
  → key, its edge strips, ring, `.ck-swing` (+90°) → tag faces with hidden
  backfaces. The edge strips (`rotateY(90deg)`) are the key's thickness, seen
  once it is edge-on.
- `skipIntro` and pages without a hero start open. Scrolling past the closed
  lock opens it. Without JavaScript a noscript style shows it open.
- The intro button (`data-wm-open`) is a transparent layer over the scene with
  the visible "Turn the key" hint at its foot; focus moves to the names.

## Rejected defaults

- A door, a threshold, a toran, a kalash: Toran's territory.
- A gold-foil card with a key icon: decoration, not an object.
- Cream paper with a terracotta accent: the generic look; the page is the
  painted wood colour instead.
- Fade-up on every section: only the lock moves.
- Numbered timeline markers for the story: it is not a process.
- A spinning/glowing "tap me" hint: the hint is a single italic line.
