// Generates the voiceover lines with Google Cloud Text-to-Speech (project welcomeme-prod).
//
//   node scripts/voiceover.cjs hi          # Hinglish, every line
//   node scripts/voiceover.cjs en cta      # English, one line
//
// Needs gcloud signed in with access to welcomeme-prod (the Text-to-Speech API is enabled there) and ffmpeg on
// PATH. Writes public/voice/<lang>/<id>.wav (48 kHz mono, loudness-normalised to -14 LUFS, leading and trailing
// silence trimmed) and prints each line's duration, so the VOICE timings in src/AdVertical.tsx can be checked
// against it. The voice gives a slightly different take each run. The access token is sent in a header and never
// printed.
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ACCOUNT = process.env.GCLOUD_ACCOUNT || "milindvedi@gmail.com";
const PROJECT = "welcomeme-prod";

const LANGS = {
  // Hinglish: Hindi in Devanagari, English words in Latin script; the hi-IN voice reads them as Indians say them.
  hi: {
    voice: { languageCode: "hi-IN", name: "hi-IN-Chirp3-HD-Sulafat" }, // female, warm
    rate: 1,
    trim: false, // the Hinglish cut was timed with the voice's own lead-in silence
    lines: [
      { id: "hook", text: "अभी भी वही पुराने invitation cards?" },
      { id: "reveal", text: "अपने special day को दीजिए... अपनी खुद की website." },
      { id: "features", text: "Photos, venue की directions, event details, और RSVP... सब एक link पर." },
      { id: "cta", text: "Welcome Me पर बनाइए अपनी. दो घंटे free preview. पसंद आए, तब activate कीजिए." },
    ],
  },
  // English: one continuous read, lines butt up against each other, a touch quicker than default.
  en: {
    voice: { languageCode: "en-IN", name: "en-IN-Chirp3-HD-Sulafat" }, // female, warm
    rate: 1.1,
    trim: true,
    lines: [
      { id: "hook", text: "Still sending the same old invitation cards?" },
      { id: "reveal", text: "Give your special day a website of its own, with your names, your story and a countdown." },
      { id: "features", text: "Photos, directions, every event and RSVPs, all in one link." },
      { id: "cta", text: "Create yours on Welcome Me. Preview free for two hours, activate when you're ready!" },
    ],
  },
};

const [langId = "en", only] = process.argv.slice(2);
const lang = LANGS[langId];
if (!lang) throw new Error(`Unknown language "${langId}". Use one of: ${Object.keys(LANGS).join(", ")}`);
const out = path.join(__dirname, "..", "public", "voice", langId);
fs.mkdirSync(out, { recursive: true });

const token = execSync(`gcloud auth print-access-token --account=${ACCOUNT}`, { encoding: "utf8" }).trim();

// Trim silence from both ends (reverse, trim the start, reverse back), then normalise loudness.
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,";

(async () => {
  for (const line of lang.lines) {
    if (only && only !== line.id) continue;
    const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "x-goog-user-project": PROJECT, "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: line.text },
        voice: lang.voice,
        audioConfig: { audioEncoding: "LINEAR16", sampleRateHertz: 48000, speakingRate: lang.rate },
      }),
    });
    if (!res.ok) {
      console.error(line.id, res.status, (await res.text()).slice(0, 300));
      process.exitCode = 1;
      continue;
    }
    const { audioContent } = await res.json();
    const raw = path.join(out, `${line.id}.raw.wav`);
    const final = path.join(out, `${line.id}.wav`);
    fs.writeFileSync(raw, Buffer.from(audioContent, "base64"));
    // Reels/Shorts play around -14 LUFS.
    const filters = `${lang.trim ? TRIM : ""}loudnorm=I=-14:TP=-1.5:LRA=11`;
    execSync(`ffmpeg -y -loglevel error -i "${raw}" -af "${filters}" -ar 48000 -ac 1 "${final}"`);
    fs.unlinkSync(raw);
    const seconds = Number(
      execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${final}"`, { encoding: "utf8" }).trim(),
    );
    console.log(`${langId}/${line.id}: ${seconds.toFixed(2)} s`);
  }
})();
