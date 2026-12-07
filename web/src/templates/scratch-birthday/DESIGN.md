# Scratch Card: design notes

Template key `birthday-scratch`, occasion BIRTHDAY, folder `scratch-birthday`, CSS prefix `sc-`.
For a teen or adult party: an 18th, 21st, 30th or 40th, with a WhatsApp-forwarding crowd.

## Concept

**A lucky scratch card, the kind sold at a mela stall or by the till of a sweet shop.** The invitation is
one long printed ticket on card stock: a wordmark ("Lucky Card"), a serial number, a foil panel, then a
back with the things every ticket has. That's a "How to claim" block (the events), a tear-off claim stub
(RSVP), a helpline (contacts) and the small print. The small print is where the jokes go: "Valid only with
cake. Gifts optional, presence compulsory."

Everything is print except the foil. The card stock carries a faint guilloche (two families of fine rings
from opposite corners, the security print on real tickets). Perforated tear lines (punched holes with a
notch bitten out of each edge) only appear where a ticket really tears: before "How to claim" and before
the claim stub. The table under the ticket on desktop is a two-tone sunburst like a fair stall's backboard.

## The one bold thing

**Scratching.** The prize panel ("You've won / an evening with / RHEA / turning 30 / Fri, 1 Jan, 8:00 pm")
is under a canvas foil with real texture: a diagonal metal sheen, rolled-on brushing streaks, grain, a
printed star field and an embossed "SCRATCH HERE". A pointer (coin cursor on desktop, finger on phone)
erases it with a ragged brush. The rim is chipped with small random bites so it tears like foil instead of
cutting like an eraser. Once about 45% is gone (sampled from the canvas alpha every 140 ms), the foil that's
left breaks into 28 irregular shards along a jittered grid with shared corners. Each shard is a small canvas
holding its own piece of the foil. They peel (a 4px lift and 4% scale) and fall with a gravity curve, top
rows first. Then a rubber "Winner" stamp thumps onto the corner of the panel.

After that, nothing on the page moves unless the guest does something: the tick boxes draw their tick, and
the claim stub gets a "Claimed" stamp.

- **Reveal button** (`data-wm-open`): always beside the panel while the foil is intact. It's for keyboard
  users, people who don't want to scratch and reduced motion. Same shard sequence. Focus moves to the prize
  panel afterwards.
- **skipIntro**: the card renders already scratched (the stamp doesn't animate).
- **SSR / hydration**: the server renders a CSS foil (the same gradient and label) over the prize. The canvas
  is drawn in an effect and the CSS layer is hidden through `data-ready` on the DOM, so there's no state
  change and no mismatch. The canvas is reprinted after `document.fonts.ready` and on resize, but only while
  nobody has scratched. The live preview re-renders on every keystroke and the prize can change height.
- **Reduced motion**: shards fade in place (CSS only). `<MotionConfig reducedMotion="user">` covers the
  RSVP swap. The markup never branches.
- **No JS**: a `<noscript>` style removes the foil.
- The rest of the page is never gated. Scratching is a treat, not a lock.

## Tokens

| Token | pista (default) | rani | holo |
| --- | --- | --- | --- |
| stock (ticket) | `#0D5C5A` | `#93104F` | `#18225A` |
| deep (table, holes) | `#073D3C` | `#640A35` | `#0D133A` |
| ink / ink-soft | `#FBF5E6` / `#C3E2DC` | `#FFF3E8` / `#F8CCDD` | `#F4F2FC` / `#CACDEB` |
| print (2nd colour) | `#FFCB45` | `#FFD54F` | `#7DE3C8` |
| paper (prize, stub) | `#FFF7E0` | `#FFF4E4` | `#F6F4FF` |
| stamp | `#B3123F` | `#0F6E66` | `#C2185B` |
| foil | silver | gold | silver with a rainbow layer (multiply + soft-light) |

Small print uses ink-soft on stock. Every pair is at least 5:1 (the lightest is pista ink-soft on teal,
about 5.5:1). Print-colour text (step dates, "Issued by") is at least 5:1 on stock.

**Type.** Big Shoulders (condensed, heavy, wood-type numerals) for the wordmark, the prize name (uppercase,
sized to the panel with `100cqi / (longest word × 0.64)` and balanced wrap), headings, the serial and the
countdown windows. Archivo for reading text. Its width axis at 80% sets the terms and conditions, as small
print is condensed on real tickets.

**Layout.** One left-aligned column, 32rem max, so on desktop the ticket sits on the sunburst like an object
on a table. The prize panel and closing are centred. Step numbers appear only when there's more than one
event, since steps are only a sequence when there are several.

## Rejected defaults

- **A confetti burst on reveal.** It's the reflex for "you won". The falling foil already is the celebration.
- **Fade-up on each section.** The only motion is the guest's own scratching and its consequences.
- **Black or near-black background with neon.** That's Neon Night's territory. This card is a saturated mid
  colour like printed card stock.
- **Paper-craft or balloons.** That's Balloon Pop, for children.
- **All-caps labels everywhere.** Only the name and the wordmark have ticket weight. Labels are sentence case.
- **A mono font for the serial.** Big Shoulders' tabular figures do the job and keep the ticket in one voice.
