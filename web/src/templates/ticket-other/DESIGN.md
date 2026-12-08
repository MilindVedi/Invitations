# Ticket — design notes

Template key `other-ticket`, occasion OTHER ("Something else"): a retirement, a reunion, a farewell, a
graduation, a puja, a get-together. The template never names the occasion; the owner's title does.

Name: **Ticket**. It is short, it reads in the picker, and the design is about one object. I tried "Gatta"
(slang for the cardboard) and "Edmondson" (the system's name). The first means nothing outside the north,
and the second means nothing to most people.

## Concept

**The small, stiff cardboard railway ticket of the 70s–90s (the Edmondson card ticket), issued at a booking
window.** The guest arrives at the window and finds a cast-iron dating press on the counter, with the end
of a card sticking out of its slot. They tap. The card feeds out to the die, the ram comes down with a
*thunk* (the scene jolts), and the date is printed on it in violet ribbon ink. The card comes through the
window and lands on the counter in front of the guest, and a TC's punch reaches in and clips a diamond out
of it. The ticket reads:

- **From** your home **to** the venue (the first event's venue, address or name)
- the hosts' names as the train, as in "Lakshmi Iyer Special" (the title when hosts are hidden or empty)
- the date and time stamped on it, a class of travel, a serial number, *Fare nil* and *Admit all*.

Below the window, the title and subtitle stay put. After that the page is quiet: one timetable board for
the events, and a strip-map line for the story. Nothing else is railway-themed.

## The one bold thing: issuing the ticket

| ms | what happens |
| --- | --- |
| 0–520 | card (scaled to 0.35, tucked behind the press housing) feeds down out of the slot to the die |
| 560–760 | ram and lever come down (an ease-in drop) and lift again; scene jolts 0.7cqi; the stamp inks in |
| 900–1600 | card comes through the window toward the guest: translate + scale to 1 + settle at −2° |
| 1700–2600 | punch slides in from the right, jaws close at 2080, a hole appears, the chad falls, punch leaves |
| 2900 | page unlocks (a second tap does it at once) |

The whole sequence is CSS keyframes keyed off `data-tk-stage` on `.tk-booking`. The delays come from
`TIMING` in config.ts (set as `--tk-*` custom properties). JavaScript only moves between stages
(`closed → issuing → open`). Animated properties: transform and opacity, plus one discrete z-index step
when the card passes in front of the press.

The press is drawn in two layers (`PressBack`, `PressFront`), so the card can sit between them and come out
of the slot. The scene is a size container and everything in it is measured in `cqi`, so the geometry
holds at any width.

## Plan, then review against the brief

First plan: a boarding-pass-style perforated stub, centred, cream card on near-black, a monospace serial.
→ **Rejected**. The brief asks for the Edmondson card, not a boarding pass. Near-black with a single accent
and monospace data labels are both generic tells. Changes:

- The card is the real proportion (about 1.62:1), with a printed rule, class and serial, and stations in
  heavy condensed capitals. There are no perforations, barcodes or stub tear. The hole is a TC's clip, not
  a punch-card circle.
- Grounds come from the subject: Indian-red station paint (`second`), pale green distemper walls with a
  green first-class card (`first`), and a night platform under sodium light with the pink card
  (`platform`).
- The violet stamp ink is the real dating-press ribbon colour. It is the one non-palette colour, used only
  on the card.
- Capitals appear **only on the ticket**, as on real tickets. Everywhere else is sentence case. There are
  no eyebrow labels and no middle-dot strings.
- Events "echo a timetable board sparingly": one dark board, with times in the board's yellow. It has no
  flip-flap animation and no LED dots.
- Story: a strip-map line with station rings, because moments in a life work like stations along a line.
- The RSVP choices are small card stubs, and the chosen one gets clipped (a diamond hole). This echoes the
  hero at the guest's own action.
- Intro: before the tap, a dashed outline on the counter shows where the ticket will land, with the hint
  inside it. The title is visible from the start (an early version hid it until the punch, which left a
  phone-screen-sized hole in the hero).

## Tokens

| Token | second | first | platform | Role |
| --- | --- | --- | --- | --- |
| ground | `#6E2A22` | `#E4E8D8` | `#142038` | page, wall |
| window | `#3A1510` | `#2C3B31` | `#0A1222` | booking-office interior |
| raised | `#7D3529` | `#D6DDC7` | `#1D2B48` | fields, countdown band |
| text / text-soft | `#F8ECD6` / `#E8CDB6` | `#1C2A20` / `#45564A` | `#F1EAD9` / `#C3CADA` | page text |
| accent | `#F3C45A` | `#1F5A39` | `#F4BE4F` | dates, rules, station rings |
| card / ink / soft | `#E7D2A0` / `#2A1C12` / `#5B4630` | `#86BA8F` / `#0F2418` / `#24432F` | `#EBC3BA` / `#2A1618` / `#5E3A3A` | the ticket |
| stamp | `#5A3A8C` | `#3F2470` | `#3F2A78` | dating-press ink |
| board / ink / time | `#1D2A24` / `#F2EAD6` / `#F3C45A` | `#22372B` / `#EEF0E4` / `#F1C75A` | `#0B1222` / `#F1EAD9` / `#F4BE4F` | timetable |
| class printed | Second class | First class | Night mail | on the card |

Type (all unused elsewhere in the repo):

- **Anton**: the railway printing works. Stations, the train name and the class on the card, plus the
  countdown figure.
- **Saira Condensed** 500–700: the card's small print, the stamp, and the timetable's times and date
  strip.
- **Zilla Slab** 400–700 with italics: the page's voice. It sets the title, headings and body text, and
  its italic is used for the invite line, the hint and the closing.

Roboto Slab was left out because it is too close to Zilla.

Sizes: body 17px. Title steps `xl/lg/md` by longest word and total length. The card's long lines size
themselves from `--w` (longest word) and `--n` (characters): `min(cap, width/(w·0.52), 2·width/(n·0.52))`
in the card's own `cqi`, so "Venkataraghavan & Bhuvaneshwari Special" fits on two lines at 390px.

## Rejected defaults

- Boarding pass / perforated stub / barcode: not this object.
- Split-flap departure board animating the events: that would be a second bold thing.
- A train illustration, steam, tracks across the page: too literal. The press, the window and the punch
  carry it.
- Countdown tiles ticking seconds: replaced by one printed figure that changes once a minute at most.

## Gate safety

Same contract as the other gated templates. The page is in the DOM from the first byte but stays `inert`
and scroll-locked until the ticket is issued. The whole scene is the `<button data-wm-open>`. `<noscript>`
shows the finished ticket. The opened state is remembered per slug in sessionStorage (read with
`useSyncExternalStore`). `skipIntro` renders the finished state with no animation. Reduced motion: the
issued card, stamp and hole fade in together in about 400ms, with no feed, thunk or punch. This is done in
CSS, together with `MotionConfig reducedMotion="user"`, and markup never branches on it.
