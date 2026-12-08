# Naam — design notes

Template key `housewarming-nameplate`. Griha pravesh (housewarming) invitation. Class prefix `nm-`.

## Concept

**The invitation opens on the gate pillar of the new home, where a signwriter is painting its nameplate.**
Almost every Indian house has its name by the gate, often before it has curtains: "Sharma Niwas",
"Shanti Kunj", "Ananda Nilayam". The name is usually hand-painted by a local signwriter: a chalk guide,
ruled lines, then a sable brush, one letter at a time, every letter given a darker *shade* offset (the
signature of Indian hand-painted signage). Then a small auspicious mark, the owner's name and the door
number underneath.

*Naam* means "name". It is short, it fits all three plate materials, and it says exactly what the template is
about. The plate paints whatever the owner typed as the title: a house name, or "The Iyer Family" when
there is no house name.

Three materials:

- **The wall and pillar**: lime-wash (neel-tinted), laterite blocks, or cement plaster. The pillar has a cap
  slab and stands on a strip of ground; that is all the architecture there is.
- **The plate**: vitreous enamel (rounded tin plate, white rim, gloss), painted wood in a carved teak frame,
  or polished black granite with a gilt border line. Four screws.
- **Paint**: one colour per palette, always with its shade. It appears only as painted things: the name,
  the kalash, the flourish, the owner line and the address.

## The one bold thing

**The brush paints the name.** The intro shows the blank plate with the name *chalked* on it (outlined
letters and two ruled lines per line of type), and one control: "Open the invitation" (`data-wm-open`).
On open, plate.tsx measures every stroke and builds one timeline:

1. a signwriter's brush (wooden handle, ferrule, wet bristles) comes in from the lower right and paints
   each letter in turn. Each letter is revealed with a `clip-path` sweep that runs exactly while the brush
   crosses it (`--d` / `--dur` per letter). The brush zigzags down-up-down inside each letter and lifts
   between letters, and lifts longer between words. Wide letters take longer: the brush moves at a constant
   speed in pixels, and a long name is scaled so it still finishes in about 3 s;
2. the flourish under the name, in one long stroke;
3. the kalash above the name, painted from the base upwards;
4. the owner line, then the address (first two parts of the first event's address), each in one stroke;
5. the brush leaves, the chalk fades, and the subtitle, date and place fade up below the plate.

The brush is one WAAPI animation (transform only) and its opacity another. A tap during painting jumps to
the finished plate, and so does scrolling past the closed gate. After that, the page is still.

## Tokens

| Token | Neela | Lakdi | Granite | Role |
| --- | --- | --- | --- | --- |
| wall | `#D3DCDA` | `#682E1E` | `#CBC7BF` | boundary wall (hero) |
| pillar | `#E9EDE7` | `#803A27` | `#E4E1DA` | gate pillar, hero text ground |
| page | `#E9EDE7` | `#6A2C1E` | `#E4E1DA` | reading ground |
| ink | `#1D2A39` | `#F7E7D2` | `#1F1E1C` | text |
| ink-soft | `#46525F` | `#E6C6A8` | `#524E47` | secondary text |
| accent | `#1C4A8A` | `#F1C350` | `#6F5317` | times, dates, links (≥ 4.5:1 on page and pillar) |
| plate | `#1C4A8A` | `#561A1D` | `#19191C` | the nameplate, date tiles, primary button |
| paint | `#FBF8EF` | `#F1C350` | `#D8B465` | painted letters |
| shade | `#0D2A55` | `#250A0B` | black | the offset shade under painted letters |

On the Lakdi pillar the hero's subtitle and place use full ink, not ink-soft, to keep contrast up on the
laterite.

Type:

- **Yeseva One**: the painted letter. It has high contrast and fat round serifs, like a signwriter's
  Roman. Used for the plate name, headings and the date tile's day. Sized to fit the plate: by its longest
  word (`--len`) and by its total length (`--chars`), so "Venkataraghavan & Bhuvaneshwari" takes two lines
  at 390px without breaking a word.
- **Khand**: the condensed sign-board letter. Used for the owner line, the address, times, dates,
  countdown numerals and the buttons.
- **Karma** (Latin + Devanagari): reading text, the invocation, the closing स्वागतम्, and the fallback for
  Indic names (Yeseva has no Devanagari).

Symbols: a purna kalash and a symmetrical flourish. No swastik, so the plate suits any family. The owner's
invocation, if any, is printed on the pillar above the plate.

## Different from the other housewarming templates

- **Toran** is a door that swings open in 3D into a home of rooms. Naam stays outside at the gate, and
  its event is *writing*, not entering.
- The siblings (milk boiling over, brass key and lock, blueprint floor plan) are about objects inside or
  plans. Naam is about the house's name and the craft of the local signwriter.

## Rejected defaults

- **A brass or acrylic nameplate in a script face** (the modern builder-flat look): it is the cliché, and a
  script face can't take a signwriter's shade. Lobster Two was considered and dropped for that reason.
- **Text that types on or fades in**: the reveal follows a real brush, letter by letter, at a speed that
  depends on each letter's width.
- **Ornament everywhere**: below the hero the page is plain: headings with a short painted dash, events
  with a small date plate echoing the big one, text links instead of pill buttons, and one more small plate
  at the end (स्वागतम्).
- **Cream + terracotta**: the palettes come from real gates: cobalt enamel on neel lime-wash, maroon
  board on Konkan laterite, and black granite on cement plaster.

## Constraints honoured

- Server and client render the same markup. Stages are state only; per-stroke timings are written as CSS
  variables when the guest taps open, never at render.
- `skipIntro` starts at "open": no chalk, no brush, everything painted.
- Reduced motion: `<MotionConfig reducedMotion="user">`; plate.tsx skips straight to the finished plate
  when the guest prefers reduced motion (a behaviour check at tap time, not branched markup). The CSS hides
  the brush, removes the sweeps and makes the details fade only.
- Looks finished with no photos, one event, a single-word title, no hosts and RSVP closed: the plate then
  carries the name, kalash and flourish (plus the venue as the address line when there is one).
