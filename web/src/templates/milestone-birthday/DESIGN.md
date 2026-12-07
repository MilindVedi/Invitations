# Milestone — design notes

Template key `birthday-milestone`, occasion BIRTHDAY, folder `milestone-birthday`, CSS prefix `ms-`.
For the big birthdays of parents and grandparents: a 50th, a 60th (shashtipoorthi), a 75th, an 80th
(sathabhishekam), "Nani turns 80". It celebrates a long life, so it should feel warm and dignified, not like a
party flyer. Usually the children or grandchildren host it, and the guests are relatives of every age, many
of them elderly, opening it on a phone. So the type is large, the contrast high and the page calm.

## Concept

**The years, counted on a brass counter.** The hero has one object: a brass-housed counter with four drums,
like the counter on an old meter or a tally clicker. Everything else is a printed family card: a programme,
a line of years, an album page, and "with best compliments from" at the bottom, as on any Indian invitation.

## The one bold thing

**The years roll by.** The page opens on the counter showing the year the honoree was born. After a short
pause it rolls up to the event's year, working like a real odometer: the units drum turns fastest, and each
drum to its left steps over only as the one beside it passes 9 → 0. It starts gently, runs quickly through
the middle decades and slows for a long while as it arrives (`roll()` in odometer.tsx; 2–3.6 s depending on
the number of years). When it stops, the year span (1946 — 2026), the age (huge, in brass), the name, then the
subtitle, date and place settle in one after another (opacity + a 14px rise, 170 ms apart).

After that, nothing moves on its own. The countdown uses the same drum windows, small and still: the digits
change in place without rolling. The only other motion responds to the guest: the RSVP stud, button presses
and the form/thank-you swap.

Implementation: Web Animations on `transform` only. Keyframes are sampled from the odometer function (180
steps, linear between), so the carry steps stay exact while the overall curve stays smooth. The stage lives in
`data-ms-stage` on the hero: `waiting` (first paint, server too, shows the birth year), `rolling`, `arrived`,
then `done`. CSS parks each strip at `--to` once the stage is `arrived` or `done`, and the animations are then
cancelled. A full-hero transparent button (`data-wm-open`, "Skip to the invitation") jumps straight to
`done`. `skipIntro` starts at `done`. In the editor's live preview the drums show the final year and the
markup re-renders on every keystroke without animating.

Reduced motion: no roll. The drums cross-fade to the final year and the hero's words fade in without moving
(CSS media block, plus `MotionConfig reducedMotion="user"` for the RSVP swap). Markup never branches on it.

## The age and years: never invented

From `model.ts`, reading only content via `toKitModel()`:

- **Age** comes from `hero.milestone`, then the title: the first 1–3 digit number between 1 and 125 ("Nani
  turns 80", "Appa's 60th"). Failing that, it comes from words that name an age: shashtipoorthi → 60,
  sathabhishekam → 80, fifty / sixtieth / seventy-five / eighty… The subtitle is not used for the age,
  because it is full of other numbers ("lunch at 12:30").
- **Birth year** is the earliest four-digit year in the milestone, title or subtitle ("Born 1946") that falls
  before the event year.
- If only one of the two is given, the other is derived from the first event's year. If both are given, both
  are shown as written.
- **Neither** → "reset" mode: the drums spin up from 0000 and land on the event's year, left drum first. No
  age is shown, no year span, and the name is set larger in place of the numeral.

## Tokens

| Token | Van (default) | Kumkum | Pital | Role |
| --- | --- | --- | --- | --- |
| ground | `#1E3328` | `#5B1A20` | `#EEE4CF` | page |
| groundDeep | `#162A20` | `#481319` | `#E4D7BC` | countdown band |
| ink | `#F3EAD6` | `#F8EDDD` | `#2D2118` | names, headings |
| inkSoft | `#C9C4AE` | `#E6CDBE` | `#5E4E42` | secondary text |
| accent | `#DDBB70` | `#EDC67F` | `#7A5516` | small coloured text (times, dates, labels) |
| age | `#E6C882` | `#F0CF8E` | `#2D2118` | the age numeral |
| brass / lit / deep | `#C49A4A` `#EBD08F` `#7A5A22` | `#CFA257` `#F0D493` `#7E5A24` | `#B08A43` `#E1C682` `#6E5220` | housing, rules, studs, button |
| drum / drumInk | `#F2E9D5` / `#1D2A22` | `#F6ECDB` / `#3A1015` | `#2D2118` / `#F1E6CF` | counter drums |
| album | `#14130F` | `#1A1210` | `#221D18` | the album page (always dark) |

Contrast (WCAG): accent is 7.3 / 8.0 / 5.3:1 on ground and at least 4.7:1 on groundDeep, inkSoft is at least
5.6:1 everywhere, text on brass is at least 5.5:1, and the album heading is 15:1.

**Type.** *Abhaya Libre* (display) is a sturdy book serif with good lining figures. It sets the drums (700),
the age (800), the name and headings (600). *Sahitya* (text) is a wide, calm serif drawn for Latin and
Devanagari, so an invocation such as ॥ श्री गणेशाय नमः ॥ is in the same voice as the card. Its old-style
figures give the small year span and dates a printed feel next to the counter's lining figures. Names are
sized by their longest word (`--len`) so "Venkataraghavan & Bhuvaneshwari" fits a 390px screen without
breaking a word.

**Layout.** One centred column (40rem, 44rem on desktop). The hero is centred and fills the viewport. The
programme and the story are left-aligned. Compliments and closing are centred like the foot of a printed card.

- *Programme*: a time column (start in accent, "until …" beneath) and details, with hairline rules between.
  It shows a single date line when everything is on one day, or a day heading per day otherwise.
- *Through the years*: story entries on a thin brass line. A brass stud and "The 1960s" open each new decade
  found in the entries' dates. Each entry gets a small tick, then its date, title and text. Entry photos are
  album prints.
- *Album*: a dark album sheet with a faint paper texture. Ivory-bordered prints in brass photo corners, each
  mounted a touch crooked (seeded per site), in a wide / tall / tall rhythm. A tall print is never left alone
  at the end.
- *With best compliments from*: centred names in the display face, as on the last panel of a card.
- *Closing*: a small brass plate with the age (or the year), one line, and the name.

## Rejected defaults

- **Party-flyer energy** (confetti, balloons, neon, a big "Happy Birthday"): that's Neon Night and Balloon
  Pop. This is for an elder, so it's quiet.
- **A film or curtain look**: Silver Screen already owns the cinema. The counter is a mechanical
  instrument, not a projector, and there are no split-flap station boards either.
- **A cream page with a terracotta accent**: the default palette is deep green and gold. The ivory palette uses
  brown-black ink and a dark bronze accent, not clay.
- **A big number with a gradient accent**: the age is a single flat brass colour. The only gradients are the
  brass fittings, which are metal.
- **Fade-up on every section**: only the hero reveals. The rest of the page is simply there.
- **Pill buttons**: Directions, Calendar, Call and WhatsApp are underlined text links. The one solid button
  is Send reply.
