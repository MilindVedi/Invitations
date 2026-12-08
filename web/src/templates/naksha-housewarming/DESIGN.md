# Naksha — housewarming

## Concept

Every new home starts as a naksha: the architect's floor plan, pinned to a
drafting board long before the walls go up. This invitation is that
drawing. A blank sheet of drafting paper, its title block's cells still
empty. When the guest opens it, the plan draws itself the way a draughtsman
works: faint construction lines first, then the walls (one quick hand going
round the outside, then the partitions), windows, door leaves swinging open
on their arcs, the balcony's sliding panels, the vastu compass turning to
north, sizes and room names. Then the plan **becomes a home**. Colour comes
in through the front door and spreads room by room (entry, pooja, living,
kitchen, bedroom, bath, balcony), each flood starting from that room's
doorway. A rug is laid, the bed is made, plants appear, a rangoli shows at
the entry and a diya lights in the pooja room. Last, the family's name is
lettered into the title block, with the date and the site below it.

That is the one signature moment. The rest of the page is the same paper
and stays quiet: Gloock headings over a thin dimension line (|———|), events
set as detail boxes with callout numbers, and the story as the drawing's
revision history (A, B, C in revision deltas).

It suits a griha pravesh, a newly built house or a new flat. The plan is a
drawing of "a home", not of the owner's actual home (every site shows the
same 1BHK-and-pooja plan), so nothing on it needs editing.

### How it differs from its siblings

- Toran (housewarming-toran): a carved front door swings open in 3D, then a
  warm, lamplit house. Naksha is flat, graphic and seen from above: the
  house before it exists, not a doorway.
- Milk boiling over, a brass key and lock, a painted nameplate: all objects
  photographed or drawn up close. Naksha is the whole house at once, as a plan.

## Tokens

### Type
- **Gloock** (display): names, headings, event names, numerals. A heavy,
  slightly blunt serif that reads like a name lettered by hand into a title
  block.
- **Red Hat Text** (text): body, form, values in the title block.
- **Barlow Condensed** (drawing lettering): room names and sizes on the plan,
  title-block captions, dates in the detail boxes. It is the narrow upright
  lettering architects use, without the cold of a monospace. Sentence case,
  never all caps.

### Palettes (config.ts)
| key | paper | lines/ink | accent (small text) | floors |
| --- | --- | --- | --- | --- |
| blueprint | #1D466D Prussian blue | #EEF4F9 | #F4C46A marigold | deep terracotta, saffron, turmeric-brown, rose, teal, leaf |
| tracing | #E6E9E3 cool tracing film | #2E3740 graphite | #8A3A1E rust | light watercolour washes |
| mitti | #8A3A24 terracotta site plan | #FBEADB | #FFD68A | olive, plum, indigo, ochre-brown, teal, green |

Every room floor passes 4.5:1 against the palette's ink, so the room labels
can sit on paper and on colour without changing colour. Ink-soft and accent
pass 4.5:1 on the paper in all three.

### Motion
- Timeline in seconds lives in `geometry.ts` (`--d` on each piece) and is
  scaled by `--nk-pace` in naksha.css. Walls: about 0.35–1.5 s, openings
  1.45–2.3 s, details 2.15–2.35 s, floods from 2.75 s every 0.2 s, life 0.4 s
  after each flood, lettering about 4.4 s. Settles to "open" at 5.6 s.
- Only transform and opacity: walls and windows scale from their start
  point, door leaves rotate about the hinge, floods are circles scaled from
  the doorway inside a static clip of the room, the compass rotates with a
  little overshoot, the name is revealed by a paper-coloured cover sliding
  off it.
- Stages: "closed" attaches the animations paused on their first frame
  (blank sheet); "drawing" runs them; "open" has no animation. skipIntro
  starts at "open".
- Reduced motion: the same timeline at 0.4× pace with fades only; the diya's
  flicker stops.

## Rejected defaults

- **Monospace "technical" labels.** It is a drawing, not a terminal.
  Barlow Condensed gives the architectural lettering and stays friendly.
- **All-caps tracked labels** in the title block. Real title blocks use
  them, but here they would read as template chrome. Captions are sentence
  case.
- **Stroke-dashoffset line drawing.** Walls are solid poché in a real plan,
  so they are drawn as filled bars growing from their start point (a
  transform), which is closer to how a wall gets drawn and stays on the
  compositor.
- **Fade-up entrances on every section.** Only the plan moves.
- **A cream page with a terracotta accent.** The paper is the drafting
  medium itself: blueprint blue, tracing film, or a terracotta site plan
  with cream lines.
- **Numbered markers everywhere.** Only events get callout numbers (they are
  a sequence, and only when there is more than one); the story uses revision
  letters because it really is a history of changes.
