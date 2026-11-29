# Balloon Pop — design notes

Template key `birthday-balloons`, occasion BIRTHDAY, folder `balloon-birthday`, CSS prefix `bp-`.
A children's birthday invitation. The guest is usually a parent opening a WhatsApp link on a phone, with a
child leaning over their shoulder — so it has to delight a five-year-old and still look considered to the adult.

## Concept

**A pop-up book page about one party.** Everything on the page is cut from coloured paper and stacked on foam
tape: a sky sheet, cloud cut-outs, layered hills, a string of bunting, a paper cake. Paper never has gradients or
gloss — depth comes only from stacking, a soft tinted shadow under each layer and a faint fibre grain. Balloons
are *folded* paper: the right half is a shade darker, as if creased down the middle and lit from the left.

The vocabulary is small and repeats: **balloons → tags**. In the opening, a popped balloon leaves a paper tag
with one party detail; on the page, each event is a gift tag on twine. Photos are mounted scrapbook-style on candy
card with paper photo corners. Grounds alternate between **sky** (hero, countdown, closing) and **paper** (the
reading sections), and every change of ground is a row of cloud bumps, so the page reads as one landscape.

## The one bold thing

The invitation opens with a bunch of balloons held at one knot. Each small balloon is a real `<button>`: press it
and it squashes on a spring; release and it pops — a white pop-star, a seeded burst of paper confetti — and a tag
swings into its place with the date, the time or the place. The big balloon carries the age (`model.milestone`).
Pop it and the knot is let go: the confetti fills the screen, the unpopped balloons float off the top, the tags
drop, the hills slide away and the hero scene *pops up* layer by layer (bunting, sun, clouds, name, badge,
numeral), the way a pop-up book page stands up when you open it.

Then calm: bunting hangs still, two clouds drift a few pixels over twenty seconds, one balloon sways at the edge
of the hero. No section fades up on scroll.

Keyboard: Tab moves between balloons, Enter/Space pops, focus moves to the next balloon; Escape or the
"Skip to the invitation" button opens straight away; a tap during the opening jumps to the end.

## Pass 1 — the plan

**Colour** (Sunshine, the default):

| Token | Hex | Role |
| --- | --- | --- |
| sky | `#CDE9FA` | sky sheet: hero, countdown band, closing, gate |
| paper | `#FFFDF7` | reading ground, clouds, tags, white balloon |
| ink | `#1D3557` | all text (navy, never black) |
| c1 tomato | `#F4583A` | the loudest paper: numeral, big balloon, bow — used sparingly |
| c2 yellow | `#FFC93C` | sun, near hill, buttons (ink on yellow 8:1) |
| c3 blue | `#4DA6E3` | far hill, balloons, mats |

Tints of c1–c3 (`#FFDCD2`, `#FFEDB8`, `#DDEFFC`) are the large paper surfaces (gift tags, RSVP sheet). Shadows
are ink-tinted (`color-mix(ink 22%, transparent)`), never neutral grey.

**Type** — two clearly different families:
- *Bagel Fat One*: display. Names, the age, headings, countdown digits. Set like stacked paper letters: ink
  letters over an offset layer of a candy colour (`text-shadow: 0 .06em 0`), never outlined in the browser's
  default way.
- *Fredoka* (variable weight + width): everything read — body 17–18px at 400, labels at 500–600, the narrow
  width (wdth 85) for compact tag labels.

Scale: major third (1.25) from 17px → 21 → 26.5 → 33 → 41.5. Names `min(17vw, 6rem)`, shrunk to fit the
longest word; the age `clamp(6.5rem, 34vw, 10rem)`.

**Layout** — one centred column (max 34rem) inside full-bleed paper scenery. Ceremonial lines centred; event
details left-aligned inside their tag because times and addresses are scanned.

```
GATE (fixed, sky)                 PAGE
  ☁            ☀                  ▽▽▽▽ bunting ▽▽▽▽        ← sky
  You're invited to celebrate        ☁      Kiaan     ☀
       Kiaan                              is turning
   (o)   (  5  )   (o)                 ✿ scalloped badge ✿   ← photo, or the numeral alone
     \     |     (o)                         ⑤ ← paper numeral overlaps
      \    |    /                   ~~~ far hill ~~~ near hill ~~~ paper hill ~~~
          bow                      Sunday, 14 December · place        ← paper
  ▁▁▁ hills ▁▁▁                    message + "Hosted by Neha & Arjun"
  Pop the balloons!                ⌒⌒⌒ cloud edge ⌒⌒⌒
  Skip to the invitation             (12) (04) (36) (09) balloons     ← sky band
                                   ⌒⌒⌒ cloud edge ⌒⌒⌒
                                   When & where — gift tags on twine   ← paper
                                   Little moments — scrapbook (if any)
                                   Snapshots — mounted photos, 2 columns
                                   Can you come? — pinked-edge sheet
                                   With best compliments from — names, each under a tiny balloon
                                   Questions? — contacts
                                   ⌒⌒⌒ cloud edge ⌒⌒⌒
                                   paper cake on the hills             ← sky
                                   See you at the party!
```

**Principles**
1. Paper only: flat fills, stacked layers, tinted soft shadows, grain. No gradients, no gloss, no outlines.
2. Three candy papers + sky + paper per palette. If a fourth colour seems needed, use a tint.
3. Every section is a different paper object (badge, balloons, tags, mounts, pinked sheet, cake) — never a
   stack of identical cards.
4. Motion belongs to the opening and to the guest's own taps. The rest stands still.

## Review against the brief — what read as default, and what changed

- *Pass 1 had every section on a white rounded card over the sky.* That is the SaaS-card kit with clouds on it.
  → Grounds now alternate sky/paper through cloud edges, and each section has its own paper object.
- *Green hills for every palette.* Literal, and the same landscape any kids' template would draw.
  → Hills are cut from the palette's own papers (blue and yellow under a blue sky for Sunshine; lilac and mint
  for Bubblegum; two leaf greens only for Jungle, where it is the point).
- *The age as a big number with a small "years" label under it* — the default hero stat.
  → The age is a paper cut-out (tomato, white paper border, foam-tape shadow) overlapping the photo badge; with
  no photo it fills the badge.
- *A confetti-dot pattern over the whole background.* Noise, and it competes with the pop confetti.
  → Confetti exists only when something is popped (and in the RSVP thank-you, which answers a tap).
- *Section headings with a tracked-out caps eyebrow ("PARTY TIME").* → No eyebrows; a Bagel heading with a
  paper offset layer is enough.
- *Four boxed countdown tiles.* → Four paper balloons, digits in Bagel.
- *Each name letter in a different colour.* Reads as a rainbow, and loud for parents. → Ink letters on one
  candy offset layer.

## Palettes

| Key | Label | Sky | c1 | c2 | c3 | Ink |
| --- | --- | --- | --- | --- | --- | --- |
| `sunshine` | Sunshine | `#CDE9FA` | tomato `#F4583A` | yellow `#FFC93C` | blue `#4DA6E3` | `#1D3557` |
| `bubblegum` | Bubblegum | `#FFE0EC` | pink `#FF77AC` | mint `#5CCFAE` | lilac `#B49AF0` | `#4B1D4F` |
| `jungle` | Jungle | `#D6EEDB` | orange `#FF8C38` | leaf `#45A865` | sand `#F0CD8C` | `#173B27` |

Body text is ink or ink-soft on sky, paper or a tint (all ≥ 4.5:1). Text on candy colours is only large display
text (countdown digits, the age), where 3:1 applies. Buttons use a palette's `btn` colour chosen for ≥ 5:1
with ink.

## Motion

- Easing: `cubic-bezier(0.23, 1, 0.32, 1)` out; `cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement
  (balloons floating away, hills sliding). Springs (`bounce` 0.35–0.45) only for things a finger touched: the
  balloon squash and the tag swinging in. Never ease-in.
- Only transform, opacity and filter animate. Confetti is pure CSS keyframes (compositor), seeded with
  `seeded(hashString(slug) + n)` so a site always bursts the same way.
- Balloons sway as pendulums around the bunch knot (each balloon + its string is one layer rotating about the
  knot), so strings never detach while they bob.
- Reduced motion: `<MotionConfig reducedMotion="user">` plus a CSS block — no bob, no confetti, no pop-up,
  no drift; a pop crossfades balloon → tag; opening is a short fade. Markup never branches on
  `useReducedMotion()` (it is read only inside the pop callback).

## Edge cases designed for

- No cover photo: the scalloped badge holds the paper numeral (or the initial when there is no age).
- No age: the big balloon carries the initial; the hero drops "is turning".
- Two children (title "Aarav & Anaya…"): names joined with "&", "are turning".
- Very long name: display sizes shrink to fit the longest word (`fitSize` in model.ts) and wrap anywhere.
- No events: no detail balloons; the gate shows the big balloon alone (plus a "Hosted by" tag if there are hosts).
- RSVP off/closed, no contacts, no story, no gallery, no message: those sections simply aren't rendered and the
  sky/paper rhythm still holds because each sky band carries its own cloud edges.
- `skipIntro` (editor live preview): no gate, page open and interactive, the pop-up entrance switched off
  (`data-bp-instant`). The skip button carries `data-wm-open`.

## Lessons from building it

- Strings live on their own layers *behind* every balloon, swaying on the same clock as their balloon; a
  revealed tag is raised above the big balloon without dragging its string over the age.
- Grid items stretch to the row: photo mounts need `items-start` and one aspect ratio per row, or the mat
  grows a polaroid band under the shorter photo.
- The thank-you is much shorter than the form; it scrolls itself into view or the guest is left looking at
  the contacts.
