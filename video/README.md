# WelcomeMe ad videos

Remotion project for the 18-second vertical ad (1080×1920, 30 fps, H.264) for Reels, WhatsApp Status and Shorts,
in two versions with the same picture and on-screen text: a Hinglish voiceover (`AdVertical`) and an English one
(`AdVerticalEnglish`).
It sits outside `web/` and `backend/` and has its own `node_modules`. The audio is the voiceover only (no music); add a track in Instagram/YouTube when posting, under the voice.

- `scripts/record.cjs`: records the product footage from the real templates.
- `src/AdVertical.tsx`: the edit (timeline, phone frame, text). `src/brand.ts`: studio palette, Kalnia + Onest.
- `scripts/voiceover.cjs`: generates the voiceovers with Google Cloud Text-to-Speech. `public/voice/hi/` and
  `public/voice/en/`: the four lines of each as WAV (committed, so a render needs no Google access).
- `public/footage/`: recorded clips (git-ignored, re-create with the recorder). `out/`: renders (git-ignored).

## Setup

```sh
cd video
npm install
```

## Re-record the footage

Start the web dev server (`cd web && npx next dev --port 3100`), then:

```sh
npm run record                    # every clip
npm run record -- ph-rsvp         # one clip
```

The recorder opens each template preview (`/templates/<key>/preview`) in headless Chrome at a 390×844 phone
viewport, 3× pixel density. It replaces the page's clock (timers, `requestAnimationFrame`, `performance.now`,
`Date` and all Web/CSS animations) with a virtual one and steps it 1/30 s per screenshot, so every frame is sharp
and the motion is exact on any machine. It clicks the real `[data-wm-open]` intro button and scrolls in code.
Clips land in `public/footage/<clip>.mp4`; raw PNG frames go to `$WM_FRAMES_DIR` (default: the OS temp dir).
Env: `WM_BASE` (default `http://localhost:3100`), `CHROME_PATH`, `WM_FOOTAGE_DIR`, `WM_FRAMES_DIR`.

Scroll positions in the clips are page offsets measured at 390px wide; if a template's layout changes, update the
numbers in `CLIPS` and re-record. Clip trims and speeds in the edit are in `SHOTS` in `src/AdVertical.tsx`.

## Voiceover

Both use a warm female voice (Google's Sulafat), one line per section.

| Section | Hinglish (`hi-IN-Chirp3-HD-Sulafat`) | English (`en-IN-Chirp3-HD-Sulafat`, 1.1×) |
| --- | --- | --- |
| Hook | अभी भी वही पुराने invitation cards? | Still sending the same old invitation cards? |
| Reveal | अपने special day को दीजिए... अपनी खुद की website. | Give your special day a website of its own, with your names, your story and a countdown. |
| Features | Photos, venue की directions, event details, और RSVP... सब एक link पर. | Photos, directions, every event and RSVPs, all in one link. |
| CTA | Welcome Me पर बनाइए अपनी. दो घंटे free preview. पसंद आए, तब activate कीजिए. | Create yours on Welcome Me. Preview free for two hours, activate when you're ready! |

The Hinglish lines each sit inside their section. The English read is continuous: silence is trimmed from each
line, each follows the last after about 0.3 s, and starts just before its scene cuts in.

To change a line, edit `LANGS` in `scripts/voiceover.cjs` and run `node scripts/voiceover.cjs <hi|en> [id]` (needs
gcloud signed in with access to `welcomeme-prod`, where the Text-to-Speech API is enabled, and ffmpeg). The voice
gives a slightly different take each run, so check the printed duration against the start times in `VOICE` in
`src/AdVertical.tsx`; the last line must end before 18 s. Cost: a few hundred characters per run, billed to
`welcomeme-prod` under "Cloud Text-to-Speech API" (Billing → Reports).

## Render

```sh
npm run studio     # preview and scrub in the browser
npm run render     # both: out/welcomeme-ad-vertical-hinglish.mp4 and out/welcomeme-ad-vertical-english.mp4
npm run render:english    # or one of them
npm run poster     # out/welcomeme-ad-poster.png (a CTA frame)
```

## The cut

| Time | What | Template |
| --- | --- | --- |
| 0–2.8 s | Hook, full-bleed: the velvet envelope's seal is pressed and it opens. "Still sending ordinary invitation cards?" | `engagement-royal` (Jharokha) |
| 2.8–3.5 s | The card rises and the camera pulls back: the envelope was a website on a phone. | `engagement-royal` |
| 3.5–8 s | "Give your special day a website of its own." Petals and names, then gold rings interlock with names engraved, then the countdown. | `engagement-royal`, `engagement-anguthi` |
| 8–13 s | Photographs, event details with directions, RSVP (two real taps on "one more guest"). | `wedding-phulkari` |
| 13–18 s | WelcomeMe wordmark, "Create yours. Preview free for 2 hours. Activate when you're ready.", welcomeme.in | — |

Text stays inside y 192–1574 (the Reels/Shorts UI covers the top 10% and bottom 18%).
