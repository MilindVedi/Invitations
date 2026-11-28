# WelcomeMe Studio — design notes

The guided flow that makes an invitation (`/create`) and the editor that changes it
(`/dashboard/sites/[id]`). Templates are loud and different from each other; the studio is the quiet
room they are made in.

## Concept

**The night before the party, at the stationer's table.** A dim aubergine room, one warm pool of lamp light,
and the invitation — the real template, live, in a phone — lying in it. Beside it, ivory cards ask one thing
at a time, the way a calligrapher would: *"Whose names shall we write?"*. The owner watches their words appear
on the invitation as they type. That moment — typing a name and seeing it set in the design — is the one bold
thing; everything around it stays still.

## Tokens

| Token | Value | Role |
| --- | --- | --- |
| night | `#23122A` | the room (page background) |
| plum | `#34193D` | raised surfaces on night |
| line | `#4D2C55` | hairlines on night |
| lamp | `#F6B04B` | the light pool, focus rings |
| ivory | `#FAF3E8` | question cards |
| ink | `#2B1830` | text on ivory |
| marigold | `#F2A33A` | the one primary action per screen |
| marigold-ink | `#8A4B0B` | accents and links on ivory (contrast) |
| mist | `#CDB9D2` | secondary text on night |

Type: **Kalnia** (wide, flared display — the questions and headings; it feels hand-lettered and festive
without being a script) and **Onest** (everything you read or type). Scale: major third from 16px.

## Layout

```
 desktop                                         phone
 ┌───────────────────────────────────────────┐   ┌──────────────┐
 │ WelcomeMe     ● ● ○ ○ ○                    │   │ ● ● ○ ○ ○    │
 │ ┌ ivory card ──────┐      ░░ lamp ░░       │   │ Whose names  │
 │ │ Whose names…     │       ┌──────┐        │   │ [ Aditya   ] │
 │ │ [ Aditya       ] │       │ live │        │   │ [ Meera    ] │
 │ │ [ Meera        ] │       │phone │        │   │              │
 │ │      [Continue]  │       └──────┘        │   │ (◉ Preview) [Continue] │
 │ └──────────────────┘                       │   └──────────────┘
 └───────────────────────────────────────────┘
```

On phones the question fills the screen and the live invitation is one tap away (a full-screen sheet), because
the invitation itself is a phone-sized design and deserves the whole screen.

## Rejected defaults

- Stepper with "Step 2 of 5" text and numbered circles → five beads, one lit per question (labelled for
  screen readers).
- A form with every field at once → one question per card; the editor groups the rest by section.
- Static thumbnails of templates → every template is shown live (an iframe of its real preview), so what you
  pick is what guests get.
- Purple-gradient SaaS look, cards with identical shadows → a lamp-lit room; ivory cards are the only
  surfaces, everything else sits on the night.

## Motion

Question changes: 240ms slide + 4px blur crossfade, direction-aware (forward goes left). The occasion photo
expands into the next screen's header (shared layout). The live phone rises in once. Nothing loops.
Reduced motion: crossfades only.
