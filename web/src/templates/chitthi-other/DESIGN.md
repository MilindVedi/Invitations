# Chitthi — design notes

Template key `other-chitthi`, occasion OTHER ("Something else": retirements, kathas and pujas, naming
ceremonies, mundan, janeu, graduations, reunions, family get-togethers). Class prefix `ch-`.

## Concept

**The invitation arrives as an inland letter.** The pale-blue antardeshiya patra was how families sent news
across India for decades: one sheet, written on the inside, folded in three, the address and a printed stamp
on the outside, franked with a round postmark. Chitthi uses only that object and the post office around it.
It is set apart from Diya (lamps lit in a dark courtyard) and from its siblings (railway card ticket, valve
radio, kite): no light, no sky, no machine, just paper, ink and a rubber stamp.

The copy never assumes an event type. The letter says "This letter brings you an invitation:" and then the
owner's own title and subtitle; the when-and-where sentence is built from the first event; the signature is
the hosts' names (or "all of us" when there are none).

## The one bold thing: postmarked, then unfolded

1. *Closed.* The card lies folded, address side up, in the middle of the screen. Printed (Inknut Antiqua, in
   the palette's print ink): "Inland letter card / अन्तर्देशीय पत्र-कार्ड", a perforated stamp (a kalash with
   mango leaves), "To," over two handwritten lines ("Everyone dear to us, / wherever you are"), and a sender
   block with the first hosts, the locality of the first venue and six PIN boxes (filled when the address has
   a PIN). The whole card is the one control (`<button data-wm-open>`, "Open the letter"), with a handwritten
   hint below it. The page below is inert and scroll-locked.
2. *Stamping* (900ms). The postmark drops onto the stamp: scale 1.75 → 0.95 → 1 with a slight turn, an
   accelerating drop then an ease-out settle; the card gives 3px under it and the wavy cancellation bars ink
   in beside it. The ring carries the first event: post office (venue locality) round the top, the time round
   the bottom, "13 JAN / 2027" across the middle. A turbulence filter roughens the ink.
3. *Unfolding* (1.7s). The top third swings up on its fold (rotateX −180° → 0, 850ms ease-in-out), the
   bottom third follows 400ms later (180° → 0), while the card slides from mid-screen to its resting place.
   The outside of the bottom third briefly shows its printed "Nothing is to be enclosed in this letter".
4. *Open.* The panels are removed and the real letter is shown; two soft creases stay at the folds.

How it folds evenly whatever the letter's length: the real letter is in flow and sets the card's height
(never below 195cqi, so the address side always fits). Three copies of the same markup sit inside the three
panels, each 300% of its panel's height and offset by 0 / −100% / −200%, so each panel shows its own third.
Copies and outside faces are `aria-hidden`; only the real letter is reachable, and it takes focus after a
keyboard open. Everything on the card is sized in container units of `.ch-stage`, so copies lay out exactly
like the original.

`skipIntro` and sites without a hero start at "open". A second tap while opening finishes at once.
Reduced motion: the timers shorten, the postmark only fades in, and the folded card is swapped for the open
letter with a 400ms cross-fade (CSS media query; markup never branches). RSVP motion runs under
`<MotionConfig reducedMotion="user">`.

After that the page is still: no scroll reveals, no hover flourishes beyond button feedback.

## The page

The letter lies on a desk (the ground). Below it, sparingly postal:

- the cover photo as a print with a white border, tilted by a seeded angle;
- countdown in printed numerals (days, hours, minutes; nothing ticks visibly);
- events as paper forms: printed labels (Date, Time, Place, Dress, Note) over dotted rules, the event name
  handwritten, and the event's own small postmark;
- story and gallery photos as tilted prints;
- RSVP as a reply card ("No stamp needed" box, choices ticked in pen, fields on dotted lines);
- compliments, contacts and a handwritten "See you soon".

## Tokens

| Token | Inland | Aerogramme | Postcard | Role |
| --- | --- | --- | --- | --- |
| ground | `#1F3352` | `#E4E8EC` | `#3A2618` | the desk |
| on / onSoft | `#EEF2F8` / `#B9C8DC` | `#1B2638` / `#46546B` | `#F5E9D0` / `#D6C29F` | text on the desk |
| onAccent | `#E9C77B` | `#A3253A` | `#EBB656` | dates on the desk, buttons, focus |
| paper | `#CFE0EE` | `#DCE8F3` | `#EEDBA6` | the card, forms, reply card |
| print | `#24477A` | `#1F3E8C` | `#863619` | printed labels, stamp, rules |
| pen | `#1B2E78` | `#14286E` | `#233466` | handwriting |
| text | `#1C2A3E` | `#1B2638` | `#2E2416` | body on paper |
| mark | `#2C2333` | `#26232E` | `#2A211D` | postmark ink |
| stamp | `#A8323F` | `#A3253A` | `#863619` | stamp's second colour, errors |

Aerogramme adds the red-and-blue airmail chevrons round every paper edge.

Type: **Courgette** (the person writing: names, title, salutation, signature, P.S., input text),
**Crimson Pro** (everything read: the letter's body, paragraphs), **Inknut Antiqua** (the government press:
labels, headings, stamp, postmark, printed Hindi and Devanagari invocations). Handwriting stays on short
lines; the title is sized from its longest word so "Venkataraghavan & Bhuvaneshwari" fits at 390px.

Motion: ease-out `cubic-bezier(0.23, 1, 0.32, 1)`, ease-in-out `cubic-bezier(0.77, 0, 0.175, 1)`, the drop
`cubic-bezier(0.55, 0, 1, 0.45)`. Transform and opacity only.

## Rejected defaults

- An envelope with a wax seal: the stock "invitation opening", and not how Indian families sent news.
- A handwriting font for the body: unreadable at length; handwriting is kept to names and short lines.
- Animating the letter text line by line after it opens: the unfold is the moment; the rest stays still.
- Stamps and postmarks everywhere: one stamp on the card, one small postmark per event form, nothing else.
- A cream page with a terracotta accent: the paper is blue (or postcard buff), the desk is dark ink.
- All-caps labels: only the postmark uses capitals, because real postmarks do.
