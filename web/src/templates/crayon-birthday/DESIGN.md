# Crayon: design notes

Template key `birthday-crayon`, occasion BIRTHDAY, folder `crayon-birthday`, CSS prefix `cr-`.
This is a children's birthday invitation for ages 1 to 10. Usually a parent opens it from a WhatsApp link, often
with the child next to them. The child should feel that they drew it, and the parent should be able to read the
time and the address at a glance.

## Concept

**A school drawing book with a picture the birthday child drew.** It is the spiral-bound drawing book every
Indian school child carries: a blue card cover, "Drawing Book" printed on it, and a white name label filled in by
a parent ("Name: Aarav, Age: 5"). Inside, on rough white paper, there is a wax-crayon picture: a scribbled strip
of sky, a sun in the corner, the child's name in wobbly capitals with each letter in a different crayon, then
"IS 5!" with the number huge. Below that, a stick figure in a party hat stands with its arms up next to a
two-tier cake with one candle per year, a flower and a row of zigzag grass.

The rest of the page is the back of the same book: a note from the parents on a lined exercise-book page, event
slips taped in with washi tape, a countdown where every number has its own patch of colouring-in, a printed
star sticker here and there, and a wobbly crayon underline under each heading.

## The one bold thing

**The picture draws itself.** The guest lifts the cover (a real `<button data-wm-open>`). It flips up on the
spiral, and the picture then draws itself stroke by stroke, the way a child would draw it: the sky, the sun, each
letter of the name in stroke order, the "IS", the big number (gone over twice, as children press harder the
second time), the stick figure, the cake and candles, the grass, and finally the colouring-in. It takes about
5.5 seconds. After that nothing on the page moves unless the guest does something: an RSVP answer gets a crayon
tick that draws in, and the thank-you message swaps in.

How it works:

- `letters.ts` is a child's crayon alphabet with A–Z, 0–9, `& ! - ' .` as **single-stroke paths** in a 10×14
  box, listed in a child's stroke order. Letters it can't draw (Indic scripts, accents) are set in Gaegu and
  fade in at the same moment.
- `drawing.ts` is a pure function from (names, age, verb, crayon box, seed) to strokes, with their colours and
  timings. Randomness (letter tilt, circle wobble, scribble jitter) is seeded per site, so the server and the
  browser render the same picture. Long names get smaller letters and are never broken mid-word. Up to three
  lines of about ten letters are written, and a pair ("A & B") gets two lines.
- Each stroke is a `<path pathLength="1">` with inline `--d`/`--t`. `crayon.css` draws it with
  `stroke-dashoffset`, keyed off `data-cr-stage` (closed → drawing → open) set by `book.tsx`.
- **Wax texture** is one SVG filter (`WaxFilter`). High-frequency fractal noise, put through an alpha matrix,
  knocks holes in every stroke where the crayon skipped over the paper's tooth, and a slow displacement roughens
  the edges. The same filter is used on every crayon mark on the page.

**Age rule.** The number comes from `model.milestone` (hero.milestone, or the first number in the title), and only
when it has one or two digits. With no age, the row shows a big coloured-in star, the cover label leaves out the
age line, and the cake gets a star instead of candles. The template never makes up a number.

`skipIntro`, reduced motion and no-JS:
- `skipIntro` starts at "open", with no cover and every stroke already drawn.
- With reduced motion, the cover fades out and the picture fades in already drawn. This is CSS only, and
  `<MotionConfig reducedMotion="user">` covers the RSVP swap.
- Without JS, a `<noscript>` style hides the cover and shows the strokes.
- If a guest scrolls past the closed book, it opens.

## Tokens

Crayon boxes (palettes). Every small text is `ink` on paper. Crayon colours are used only for marks, big
lettering and patches behind dark numbers.

| Box | paper | ink / ink-soft | cover | name crayons | age |
| --- | --- | --- | --- | --- | --- |
| classic | `#FBFBF8` | `#23263A` / `#4A4E63` | `#2867D2` | red, blue, green, purple, orange | `#E0352B` |
| pastel | `#FCFBFD` | `#2A2440` / `#524B69` | `#8E6BD8` | berry, deep lilac, teal, coral, blue (darker crayons from the box, so the name reads) | `#C2417A` |
| jungle | `#F6F6EE` | `#1F2A1F` / `#454F40` | `#2D7F36` | leaf, tiger, river teal, earth, red | `#D2541A` |

Name crayons are picked to read on white. Yellow and the light pastels are kept for the sun, the grass and the
colouring-in.

Type:
- **Gaegu 700** sets headings, the subtitle, the countdown numbers, the cover and fallback letters. It is a real
  child-like hand. It is set loose by default, so it gets a little negative letter and word spacing. Gaegu has
  no curly apostrophe, so owner text set in it goes through `forHand()`, which straightens quotes.
- **Andika 400/700** sets everything people read. It is SIL's typeface for beginning readers: open,
  unambiguous letterforms, so a parent never squints at an address.

Lined pages use a 1.75rem rhythm. The ruled lines sit under each text line, and the event slips keep their head
to exactly three lines.

Motion:
- Cover: 720ms with `cubic-bezier(.77,0,.175,1)`, a `rotateX` from the top edge.
- Strokes: `cubic-bezier(.45,.05,.4,1)`, which is slow to start and quick through the middle, like a hand.
- Stroke windows are in `TIMING`. A long name writes faster rather than making the guest wait longer.

## Layout

Phone: the book is full width, and under it a centred caption (subtitle, day, time, place), then the taped
cover photo. Desktop (1024px and up): the book is on the left and the caption and photo on the right, so both are
on the first screen. Sections below use one left-aligned 40rem column, as if a child writes from the margin.

## Rejected defaults

- **Balloons, confetti or bunting as the motif.** Balloon Pop already owns those, and Neon Night owns glow.
  Crayon is about drawing, not decorating a room.
- **A crayon-look web font for the name.** It would be a static picture of crayon. Real strokes that draw in
  order are the whole point.
- **Cream paper with a serif.** This is cool white school paper with a faint tooth, set in a child's hand and a
  reading font.
- **Crayon-coloured body text.** It is pretty but fails on paper in the pastel box. All reading text is dark
  graphite.
- **Every section fading up on scroll.** There is one moment, at the top, and the page is calm after it.
- **Identical rounded cards.** Each slip is a torn-off ruled page, slightly crooked, held by tape. The note from
  the parents is a different page with a sticker. Photos are prints with tape.
