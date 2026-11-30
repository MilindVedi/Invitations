# Phulkari — design notes

Template key `wedding-phulkari`. A Punjabi wedding invitation. Class prefix `pk-`.

## Concept

**The invitation is a length of hand-spun khaddar with a bagh being embroidered on it.** Phulkari ("flower
work") is darned from the back of the cloth in untwisted silk floss — long horizontal floats with tiny picks of
the ground showing between them — and when the whole cloth is covered it is called a *bagh*, a garden. The
*vari da bagh* is the one the groom's family gives the bride on the wedding day: golden-yellow diamonds inside
diamonds, all over a madder-red ground. That cloth is this template.

Two materials only:

- **Khaddar** — the ground. Coarse, warm, visibly woven (a faint warp/weft texture with slubs). Everything
  the guest reads sits on it, in undyed-silk ivory.
- **Pat (silk floss)** — the thread. It appears only as *stitches*: short rounded floats with a sheen across
  them, never as flat fills or gradients-as-decoration. Golden yellow dominates; saffron, magenta and parrot
  green are used the way an embroiderer uses them — for the small cores and single lines that make the gold
  sing.

The bagh's grammar is a counted grid, so every ornament here is built on one: lozenges, the eight-point star
(eight rhombi, each darned in its own direction so light catches them differently), and the sawtooth
*hashiya* border that frames a phulkari's field.

One deliberate imperfection: embroiderers stitch one odd motif into a bagh to ward off *nazar* (the evil eye).
Every invitation's field has one diamond core in an odd thread, placed by a seed from the site's slug — so
each couple's cloth is its own.

## The one bold thing

**The bagh stitches itself.** On load the field fills row by row: short darn stitches appear one after another
across each row, left to right and then back right to left (the way a darning needle travels), rows
overlapping like many hands at work. The hashiya border runs along beneath it. Then the couple's names are
*embroidered* — set in a satin-stitch fill (fine diagonal floats with sheen) and revealed stitch-width by
stitch-width, the first name sewn left to right, the second right to left. The subtitle, date and venue land
on three dhol beats (a small drop with a thump). After that the page is still: no fade-up sections, no loops.

## Tokens

| Token | Bagh | Rani | Raat | Role |
| --- | --- | --- | --- | --- |
| cloth | `#8E2C1B` | `#87144E` | `#1E2757` | khaddar ground |
| cloth-deep | `#6A1E11` | `#640C39` | `#141A3D` | bands, patches |
| cloth-lit | `#A83C26` | `#A2265F` | `#2C3772` | weave highlight |
| ink | `#FCEBD2` | `#FFEEDF` | `#F8EEDC` | text (undyed silk) |
| ink-soft | `#EFCBA5` | `#F5C9DA` | `#CFC7DE` | secondary text |
| gold | `#F2B33D` | `#F4B942` | `#F0B43C` | the dominant thread |
| saffron | `#EE7F22` | `#F28A2E` | `#EF8A2B` | thin lines |
| magenta | `#D9367C` | `#E2438A` | `#E04C8C` | cores (accent) |
| green | `#82B83B` | `#8CC63F` | `#86C046` | cores (accent) |

- **Bagh** (default): rust ground, gold diamonds (every other one with a saffron inner ring), cores alternate
  magenta / green.
- **Rani**: rani-pink ground; magenta disappears into it, so cores are green and saffron.
- **Raat**: indigo ground, the multicolour bagh — diamonds alternate magenta-ringed and green-ringed, gold
  between.

Body text ink on cloth is ≥ 7:1 in all three; ink-soft ≥ 5:1; gold text ≥ 5:1.

**Type** — two families, both drawn for Latin *and* Gurmukhi, so the invocation and the Punjabi lines are set
in the same voice as the English:
- *Baloo Paaji 2* (Ek Type): rounded, heavy terminals — letters that look like they were filled with thread.
  Names at 800, headings at 700.
- *Mukta Mahee* (Ek Type): a plain humanist sans for everything read — times, addresses, the form.

Scale: perfect fourth (1.333) from a 17px base — 17 / 22.7 / 30 / 40 / 54; names
`min(6.25rem, 17cqi, 175cqi / longest-word-length)` so a long name shrinks instead of breaking the line.
Gurmukhi lines carry `lang="pa"` (detected by script for the owner's invocation).

## Layout

Mobile (the main canvas): one column on cloth. The bagh is a full-bleed band at the top — the guest sees the
textile first, edge to edge, ending in the hashiya. Ceremonial text is centred; things that are scanned
(events, the story, the form) are left-aligned.

```
 ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ
┌────────────────────────┐
│◆◇◆◇ bagh field ◆◇◆◇◆◇◆│  stitches itself, row by row
│◇◆◇◆◇◆◇◆◇◆◇◆◇◆◇◆◇◆◇◆◇◆│
└▲▼▲▼▲▼ hashiya ▲▼▲▼▲▼▲─┘
        HARLEEN            satin-stitched names
           ✷
       JASKARAN
   are getting married      ← three dhol beats
   date / venue
   [ sewn-on cover photo ]
   families · message
 ▓▓ countdown band ▓▓
   story — a running-stitch thread with stars
   programme — stitched patches, date tag left
   glimpses — patchwork grid
   rsvp — choices fill with stitches
   with best compliments from — names only, saffron stitch rule, two columns ≥640px when > 3
   contacts · ਜੀ ਆਇਆਂ ਨੂੰ
```

Desktop (≥1024px): the cloth splits. The bagh becomes a sticky full-height panel on the left (a phulkari hung
beside the invitation) with a vertical hashiya on its edge; the invitation scrolls on the right in a ~38rem
column, left-aligned so it reads against the panel.

```
┌──────────────┬┬──────────────────────────────┐
│              ││  ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ                │
│  bagh field  ││  Harleen                     │
│  (sticky)    ││  ✷ Jaskaran                  │
│              ││  are getting married …       │
│              ││  … every section …           │
└──────────────┴┴──────────────────────────────┘
```

## Principles

1. Thread is only ever stitches. If something is gold, it is made of floats with gaps (or a running-stitch
   line of rounded dashes) — never a flat gold fill, never a gradient wash.
2. Gold leads, colour punctuates. Magenta/green/saffron are cores, single lines, and one accent per event.
3. Built on a grid. Ornaments are lozenges, rhombi and sawtooth — counted-thread geometry, no florals, no
   paisley clip-art, no mandala.
4. The noise is in the stitching, the calm is in the layout: generous space, few rules, one band.

## Review against the brief (second pass)

| First idea | Why it read as default | Revised to |
| --- | --- | --- |
| Envelope / curtain gate before the page | Jharokha's pattern; a tap between a WhatsApp guest and the date | No gate. The stitching *is* the opening and plays on first paint (pure CSS, so it starts before hydration) |
| Cover photo inside a diamond window in the motif | Gimmicky crop; a diamond shows half the photo | Photo sewn on below the names as a patch (running-stitch frame, star corners); with no photo the patch is simply absent and the bagh carries the hero |
| Centred card on a dark surround for desktop | The card-on-velvet of Jharokha, and the generic invitation look | Split cloth: sticky bagh panel + scrolling column |
| Four boxed countdown tiles | Default countdown | One line of heavy numerals on a darker band, units separated by stitched lozenges |
| Photo carousel | Jharokha's single swipe window | Patchwork grid (full / half / half), each photo with its own stitched frame |
| Gold text for names | "Gold foil" is the cliché of every Indian wedding card | Satin-stitch fill: diagonal floats with sheen, revealed stitch by stitch |
| "01 02 03" event markers | Events are not a numbered process | Date tags (day / month) — the information guests scan for |
| Eyebrow labels over headings | Template chrome | Plain sentence-case headings in Baloo, a three-stitch rule under each |

## Motion

- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` (out) for anything entering; `cubic-bezier(0.77, 0, 0.175, 1)` for
  on-screen movement. Never ease-in. The two stitch reveals use `steps()` on purpose — a stitch is whole or
  not there.
- Only transform, opacity, clip-path and filter animate.
- The stitching is CSS keyframes on the server-rendered SVG: each stitch carries its row (`--r`) and its
  place from the needle's starting side (`--c`); the delay is computed in CSS, so desktop (taller panel) can
  run faster rows with one media query. Rows the phone never shows are not rendered there (`display:none`).
- Interaction motion only where it shows a change: an RSVP choice fills with stitches (clip sweep in the
  needle's direction), the form swaps to a thank-you whose ਧੰਨਵਾਦ is embroidered like the names.
- `prefers-reduced-motion`: everything is stitched already, names visible, the beats become a short fade.
  Handled by `<MotionConfig reducedMotion="user">` plus a media block in `phulkari.css` — never by branching
  markup on `useReducedMotion()`.

## Lessons from building it

- The first lattice (period 14, one- and two-cell rings, floats cut at fixed pick points) read as confetti:
  thin rings make every row a string of dots. What reads as a bagh is **wide bodies and thin lines** — period
  16, a five-cell body, a one-cell lattice line — with each run divided into *equal* floats of about 3½ cells,
  so the gaps are symmetric inside every diamond and the eye sees order.
- One name over two lines shared one vertical sheen, so the second line looked darker; the sheen layer is now
  sized `1lh` and repeats per line.
- The field is ~1,800 rects in the server HTML (the phone renders ~420 of them; the rest are `display:none`
  below 640px). It is a client component only so the RSC payload carries its few props, not the stitches.

## Photo in the pattern (optional)

The owner can set one of their photos into the bagh itself (`hero.patternMediaId` → `KitModel.patternPhoto`;
offered in the editor's Photos section because `meta.features.patternPhoto` is set). Chosen after a mock-up of
four treatments (photo under see-through stitches, a veil, a luminosity blend, a window): **the window** — the
couple clear in the middle, the photo dissolving into the embroidery at the edges, the stitches faintly over it.
It is *not* the rejected "photo in a diamond": no hard crop, nothing clipped to a motif. With no photo chosen
nothing is rendered and the template is exactly as before.

- `.pk-window`: an `<img>` absolutely over the field (above the bagh SVG, below the desktop hashiya), `object-fit:
  cover`, `object-position: center 22%` (portraits keep their faces in a landscape band), `opacity: .95`.
- Mask (both `mask-image` and `-webkit-mask-image`): `radial-gradient(ellipse 46% 62% at 50% 45%, #000 45%,
  transparent 100%)` — the same on the phone band (~412×302) and the desktop panel; on the landscape band the
  ellipse is nearly a circle, on the tall panel a portrait oval, both of which suit a couple photo.
- Width: the phone band is full width; a wide band (640–1023px) caps the window at 1.5× the band's height so a
  portrait is not cropped to foreheads; on desktop it stops at the vertical hashiya (`calc(100% - 36px)`).
- Timing: the stitching stays the opening. The window surfaces only when the last *visible* stitch has landed,
  computed in CSS from the stitching tokens — `--pk-window-at = t0 + last-row × row-ms + last-step × col-ms +
  240ms` (phone: row 32, step 21 ≈ 2.26s; ≥640px step 26; desktop row 79 ≈ 2.40s) — then a 1400ms ease-out from
  `opacity: 0; blur(6px)` to rest. No script, so it runs from the server HTML.
- `pk-still` (editor preview / `skipIntro`): shown at once. Reduced motion: a 300ms fade with no wait (the bagh
  is already stitched).
- The window may cover the nazar stitch when its seeded spot is near the centre; the cloth keeps it, the photo
  sits over it.

## Editor preview (`skipIntro`)

`skipIntro` adds `pk-still` to the root: the bagh is shown stitched, the names, beats and hashiya appear at
once. There is no gate, so nothing is inert and nothing locks scroll in either mode.

## Edge cases designed for

- No cover photo: the patch is not rendered; the hero is bagh + names, which is complete on its own.
- No pattern photo (the default): the bagh is all embroidery, as designed. The same photo may be both cover and
  pattern photo.
- Single honoree / long name: one satin line, sized by its longest word, wraps at spaces.
- One event or five: patches stack; accent thread cycles gold → magenta → green.
- No story / gallery / contacts / compliments / message: sections drop out; the countdown band and hashiyas keep rhythm.
- RSVP closed: the heading stays with a one-line note; disabled: the section is gone.
- Invocation in any script: Gurmukhi → `lang="pa"`, Devanagari → `lang="hi"`.
