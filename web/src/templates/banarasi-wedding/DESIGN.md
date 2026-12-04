# Banarasi — design notes

Template key `wedding-banarasi`. A North Indian (Hindu) wedding invitation. Class prefix `bn-`.

## Concept

**The invitation is a Banarasi silk saree, being woven.** A Banarasi is silk brocade from Varanasi: a deep
silk ground with *zari* (gold or silver metal thread) floated across it to form *kadhua butis* (small woven
motifs scattered over the body), a heavy *pallu* (the end panel, crossed by woven bands), *kinara* (the
selvedge borders running down both long edges) and *konia* (the corner motif where border meets pallu).

Three materials only:

- **Silk** — the ground. Deep, with luster: broad diagonal bands where the floats catch light, over a fine
  horizontal weft. Everything the guest reads sits on it, in ivory.
- **Zari** — the metal thread. It appears only as *woven* gold: a lit-to-deep gradient ribbed by fine
  horizontal picks (the weft that binds the metal down). The names, the butis, the borders, the numerals.
- **Meena** — one coloured silk inlaid into the zari motifs (meenakari): emerald on lal, blush on pyaazi,
  red on neelambari. Only ever a small dot inside a motif.

Vocabulary (ornaments.tsx): the **keri** (mango/paisley) and the **phool** (eight-petal flower) are the two
butis; the **bel** (vine with keri leaves) is the pallu band and, turned on its side, the desktop kinara; the
**konia** is a corner spray (a big keri leaning into the field, two small ones along the edges, two zari
arcs, a run of picks); the **ashrafi** (eight keris round a phool, like the gold-coin buti) sits between the
names and closes the page.

## The one bold thing

**The brocade weaves itself.** On load (CSS only, with the first paint):

1. Warp — fine gold threads drop onto the loom, top to bottom (650 ms, ease-out).
2. Weft — the cloth rises from the bottom *pick by pick* (`steps(26)`, 1.7 s): the butis, the pallu bands and
   the konia appear beneath a bright zari fell line that climbs in step, using up the bare warp above it.
   The plain clearing behind the names settles in as the fell passes the middle.
3. The names are woven in zari, rising pick by pick (`steps(12)`), first then second, the ashrafi between;
   then each catches the light once (a single sheen sweep).
4. Subtitle, date and place rise in on three soft beats. After that the page is still: no scroll reveals,
   no loops.

A transparent full-hero button (`data-wm-open`, "Skip the weaving") jumps to the final state while it plays.
`skipIntro` renders `data-bn-stage="still"`: every hero animation is `none`, the page is in its final state.
Reduced motion: no warp or fell; the cloth and words fade in together (400 ms). Motion (RSVP swap) runs under
`<MotionConfig reducedMotion="user">`.

## Layout

- **Hero**: full viewport. Pallu band top (narrow) and bottom (heavier), konia in the four corners, butis
  everywhere except a soft clearing behind the words. Centred, like a printed card.
- **Body**: the length of the saree — a centred column (max 46rem) between kinara borders down both edges
  (a 16 px diamond chain on phones, the 72 px bel on desktop). Everything centred.
- **Countdown**: a strip of brocade across the full width with pallu bands top and bottom; the numbers sit on
  a plain framed panel.
- **Events**: each ceremony is a *page of the wedding card* — deep-silk panel, zari double frame, small konia
  in each corner, centred: name, weekday, date in zari, time, a phool, venue, dress, notes, actions. Two
  pages per row on desktop.
- **Photos**: zari frame (heavy outer thread, fine inner thread).
- **Closing**: the ashrafi, "शुभ विवाह" woven in zari, "Your presence is our blessing", sign-off.

## Tokens

| Token | Lal | Pyaazi | Neelambari | Role |
| --- | --- | --- | --- | --- |
| silk | `#7A0E1D` | `#9C4A60` | `#14214B` | ground |
| silk-deep | `#54070F` | `#733246` | `#0B1433` | bands, pages, fields |
| silk-lit | `#97202F` | `#B45F76` | `#22336B` | luster |
| zari | `#E2B65A` | `#E4E2EA` | `#E0B45A` | metal thread |
| zari-lit / deep | `#FBE6A6` / `#A37425` | `#FFFFFF` / `#9C98A8` | `#F9E3A8` / `#9C7128` | zari gradient |
| meena | `#2F7A58` | `#F3C4CC` | `#B4304C` | inlay dot |
| ink | `#FBEBD4` | `#FFF4F2` | `#F6ECD8` | text |
| ink-soft | `#EBC9A9` | `#F6D5D8` | `#CBC5DA` | secondary text |

Pyaazi is a deep onion-rose rather than pastel so ivory text and silver zari both keep contrast (ink ≈ 5.5:1).

## Type

- **Vesper Libre** (display: Latin + Devanagari) — high-contrast, wedge-serifed book face; reads like a
  letterpress card and takes the zari fill well at 700. Names, headings, numerals, "शुभ विवाह".
- **Halant** (text: Latin + Devanagari) — a calm serif for everything read, at 18 px.

Neither is used by another template (Phulkari: Baloo Paaji 2 / Mukta Mahee; Kolam: Arima / Hind Madurai;
Jharokha: Rozha One / Tiro Devanagari Hindi).

## Rejected defaults

- **Rajasthani arches, jharokhas, mehrab frames** — Jharokha's territory. Frames here are rectangular,
  like woven panels.
- **Kanjeevaram temple borders / kolam lines** — Kolam's. The border here is a bel vine.
- **Stitch marks, running stitches, satin diagonals** — Phulkari's. Zari is woven, so its texture is
  horizontal picks, and every reveal rises bottom-up like cloth on a loom.
- **Mandala/rangoli wheels, marigold garlands, generic paisley clip-art** — the keri here is one drawn shape
  reused at every scale.
- **Fade-up on every section** — one opening, then stillness.
