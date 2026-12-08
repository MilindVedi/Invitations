# Ubaal — design notes

Template key `housewarming-ubaal`. Housewarming invitation. Class prefix `ub-`.

## Concept

**The first milk boiled in the new kitchen, left to overflow for prosperity** — the moment at the
heart of a griha pravesh, gruhapravesam, paal kaachal or vastu shanti, and one every Indian family
recognises whatever they call the ceremony. The guest is standing in the new kitchen: a lime-washed
wall, a tiled dado, the kitchen platform running edge to edge, a low steel stove, and on it a brass
patila seen side-on.

Where Toran (the other housewarming template) is about arriving at the *front door*, Ubaal is about
the *kitchen* — the first thing a family really uses in a new home. No doors, keys, plans or
nameplates.

## The one bold thing

Tap "Boil the milk" (`<button data-wm-open>`):

1. the flame catches under the pot (scale from a sliver, blue cores, amber tips) and throws warm
   light on the wall and the pot's base;
2. steam starts to rise; the milk warms slowly, then surges up from behind the pot's body and
   crowns over the rim as foam;
3. foam folds over the lip and six runs of milk slide down the sides in an irregular order, each
   slowing as it goes, the way milk does;
4. the flame is turned down to a simmer, the crown sinks a little as the milk settles — and the
   family's name, then the line under it, then the date, appear below the platform.

All of it is transform/opacity on SVG shapes: the crown is a stack of circles drawn *behind* the
pot body and translated up; the runs are translated down inside a clip shaped like the pot; the foam
over the lip is scaled from the rim. No filters, no path morphing. Choreography lives in `ubaal.css`
under `[data-ub-stage="boiling"]`; `stove.tsx` owns the stage (closed → boiling → open, 5.2 s).

Then calm: the flame flickers and a little steam drifts in the hero, nothing else moves. Sections
below have no entrances or scroll effects. Scrolling past the closed hero opens it.

Base styles are the settled state, so `skipIntro`, no-JS (noscript override) and the small pot in
the closing all show the finished, overflowed patila.

## Tokens (palette `pital`, the default)

| Token | Hex | Role |
| --- | --- | --- |
| wall | `#ECEAE3` | lime-washed wall — every reading surface |
| tile / trim | `#DCE1E0` / `#A9B2B4` | morning-steel dado behind the stove |
| counter | `#34383A` | kadappa-stone platform edge |
| metal | `#C3923A` (lit `#F0D48E`, deep `#7E5A1C`) | the patila; section dividers |
| milk | `#FFFDF8` (shade `#D9D3C4`) | milk and foam |
| ink | `#24231F` | text |
| ink-soft | `#5E5B52` | secondary text (5.6:1 on wall) |
| accent | `#855A14` | small coloured text: dates, times (5.0:1 on wall) |

Palettes (`content.theme.palette`):
- **pital** — brass pot, cool morning wall, pale steel-grey tiles, dark stone platform.
- **tamba** — copper pot, oxide-pink plaster, terracotta tiles with pale grout, red-oxide platform
  (accent `#8A3519`, 5.6:1).
- **raat** — night kitchen: slate wall, deep teal tiles, brass pot glowing in the flame's light
  (accent `#E2B564`, 8.5:1).

## Type

- **Petrona** (display): a sturdy, warm text serif with a real italic. Reads like lettering on a
  steel dabba or a shop sign — domestic, not ceremonial. Names, headings, the subtitle and the
  family message in italic.
- **Mukta Vaani** (text): quiet humanist sans that also carries Gujarati script.

Names are sized to fit their box from the longest word (`--len`) and step down for long titles
("The Venkataraghavan family of Mylapore"); a pair stacks with a small italic ampersand.

## The page

One left-aligned column (40rem) on the wall. Sections are separated by the turned lines of a brass
pot (two hairlines in metal), which is the only ornament. Events put the time first (that's what a
guest planning around a muhurat looks for). The closing repeats the settled pot, small, with the
wish the ritual makes: "May this home always overflow". Copy never names a particular ceremony.

## Rejected defaults

- A front door, toran, kalash or rangoli as the hero — that's Toran.
- Milk drawn as a gradient blob with a gooey SVG filter — expensive, and it blurs the crisp
  illustration; circles + clips read as milk and animate on the compositor.
- Overflow drips that stretch with scaleY — the rounded ends distort; sliding inside a clip keeps
  them true.
- Gold-on-maroon "festive" palette; marigold everywhere; mandala corners.
- Fade-up entrances on every section.
- A regional-script closing line (Toran and Kasavu do that) — this template's copy has to work for
  every region and ceremony name.
