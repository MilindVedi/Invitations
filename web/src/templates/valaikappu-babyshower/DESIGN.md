# Valaikappu — design notes

Template key `babyshower-valaikappu`, occasion `BABY_SHOWER`. Class prefix `vk-`, fonts namespaced `--vk-font-*`.

## Concept

**The bangle ceremony for the mother-to-be.** In a Tamil *valaikappu* (and a Telugu *seemantham*, a North Indian
*godh bharai*, a Marathi *dohale jevan*) the women of the family slide glass bangles onto her wrists, one each,
with a blessing. The jingle is said to reach the baby. This template is that moment and nothing else: a
bangle-seller's velvet roll, and red, green and gold glass stacking up on it.

Two materials only:

- **Glass bangles** — drawn as shallow ellipses seen from just above: a darker far half behind the roll, a near
  half in front with a dark rim, a thin highlight along the top of the tube, and (on landing) a glint. Gold
  bangles are thinner than glass ones, as they are on a real wrist.
- **The ground** — a flat festive colour (haldi yellow, temple brown, peacock teal) with a barely visible twill.

Copy is warm and family-voiced ("With blessings for the mother-to-be", "Come and bless her", "Every bangle carries
a blessing") and never names one region's ceremony, so the owner's own event name carries that.

Clearly not Lullaby (`babyshower-lullaby`): no pastel, no felt, no nursery, no night sky. Saturated
ceremonial colour and glass.

## The one bold thing

Guests tap **Add your bangle** (a real `<button data-wm-open>`) and eighteen bangles slide down the roll one by
one, bottom first — each falls with gravity (ease-in), lands, bounces 4 units and settles, and a small spark
glints on its near side. The gap between drops shortens as the stack fills (≈190ms → 90ms), the way hands speed
up once a rhythm is found. When the last bangle lands, the names arrive, then the subtitle, date and place.
After that nothing moves. The closing repeats the finished stack, small and still.

Scrolling past the closed hero opens it (no stuck page). `skipIntro` and pages without a hero render the final
stack. All motion is CSS (transform/opacity) driven by `data-vk-stage` = closed / stacking / open
(`stage.tsx`); reduced motion keeps the sequence as a fade only, no fall, no glint.

## Tokens

| Token | Haldi (default) | Temple | Peacock | Role |
| --- | --- | --- | --- | --- |
| ground | `#F0BC35` | `#2A1810` | `#0C3A47` | page |
| ground-deep | `#E3A823` | `#1D0F09` | `#072A34` | countdown band, fields |
| ink | `#3D0A10` | `#F7E8C8` | `#F4EEDB` | text |
| ink-soft | `#5E1E17` | `#D9C29E` | `#BED6D3` | secondary text |
| accent | `#0A4627` | `#EBB64E` | `#EFC25C` | times, dates, units |
| button / ink | `#8F1225` / `#FFF1CC` | `#E6AE3E` / `#2A1810` | `#E9B640` / `#082C36` | primary button |
| velvet | `#7E1424` | `#5B1A1C` | `#1B1F4E` | the roll |
| glass a / b / c | `#C8152D` `#13793E` `#F7D35E` | `#D11F3A` `#22955A` `#E8B13F` | `#DB3B80` `#2FB36E` `#E9B640` | bangles |

Contrast on ground (and on ground-deep): ink ≥ 9.5:1, ink-soft ≥ 5.9:1, accent ≥ 4.8:1 in every palette.
Gold glass on the haldi ground keeps its edge through a dark rim stroke; in the edge-on bands gold is mixed toward
ink (`--vk-glass-c-edge`).

**Type** — both families drawn for Latin *and* Tamil, so a Tamil invocation or name is in the same voice:
- *Noto Serif Tamil* at 87.5% width, weight 600 — names, headings, the message. Names size to their box with
  container units: `clamp(2rem, 100cqi / (longest-word × 0.6), 4.6rem)` (5.6rem on desktop), so
  "Venkataraghavan & Bhuvaneshwari" fits at 390px.
- *Catamaran* — everything read: times, addresses, the form.

## Layout

Mobile: one centred axis — stack, blessing line, names, subtitle, date, place. Desktop (≥ 900px): the stack on
the left, the words left-aligned beside it. Below the hero, a 40rem column; ceremonial text centred, events and
the story left-aligned against an edge-on bangle stripe.

The only ornament is **bangles seen edge-on**: a short striped band under each heading, a vertical stripe beside
each event, thin full-width strips on the countdown band.

## Rejected defaults

- Pastel baby palette, clip-art rattles and storks, "Oh baby!" type — that is not this ceremony.
- A drawn hand or arm (uncanny at this size); the velvet roll is what a bangle-seller actually uses.
- Fade-up on every section; a looping jingle after the stack is done.
- Kurale (in the reserved pool) — already used by Varmala; Gotu has no Tamil.
