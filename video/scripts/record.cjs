// Records frame-perfect product footage of WelcomeMe templates for the ad.
//
//   node scripts/record.cjs [clipName ...]      (default: all clips)
//
// Needs the web dev server (cd web && npx next dev --port 3100) and Chrome.
// Env: WM_BASE (default http://localhost:3100), CHROME_PATH, WM_FOOTAGE_DIR (default public/footage),
// WM_FRAMES_DIR (raw PNG frames; default <tmp>/welcomeme-frames).
//
// Why not page.screencast(): it captures at CSS-pixel size (390px wide) and drops frames. Instead the page's clock
// is virtualised (rAF, timers, performance.now, Date and every Web Animation, CSS included), and each video frame
// is "advance 1/30 s, then screenshot" at deviceScaleFactor 3. Every frame is sharp and the motion is exact,
// however slow the machine. Frames are encoded to an all-intra H.264 MP4 per clip.
const path = require('path');
const fs = require('fs');
const { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const BASE = process.env.WM_BASE || 'http://localhost:3100';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = process.env.WM_FOOTAGE_DIR || path.join(__dirname, '..', 'public', 'footage');
const FRAMES = process.env.WM_FRAMES_DIR || path.join(require('os').tmpdir(), 'welcomeme-frames');
const FPS = 30;
const DT = 1000 / FPS;
const VIEWPORT = { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true };

// ---------------------------------------------------------------------------------------------------------------
// The clips. Each step is one of:
//   { hold: ms }                          advance time, recording frames
//   { click: selector }                   real click (no time passes)
//   { type: selector, text, perChar }     real typing, perChar ms between keys (recorded)
//   { scrollTo: selector|number, offset, dur, ease }   programmatic scroll, recorded
// ---------------------------------------------------------------------------------------------------------------
const CLIPS = {
  // Hook: the velvet lifafa (Jharokha). Seal pressed, flap opens, card rises and becomes the page, petals fall.
  'royal-open': {
    url: '/templates/engagement-royal/preview',
    steps: [{ hold: 600 }, { click: '[data-wm-open]' }, { hold: 5200 }],
  },
  // Reveal: Anguthi's gold rings glide in, interlock, names engraved.
  'anguthi-open': {
    url: '/templates/engagement-anguthi/preview',
    steps: [{ hold: 200 }, { click: '[data-wm-open]' }, { hold: 4300 }],
  },
  // Reveal: Anguthi's countdown, drifting into view.
  'anguthi-countdown': {
    url: '/templates/engagement-anguthi/preview?still=1',
    steps: [{ scrollTo: 1380, dur: 1 }, { scrollTo: 1640, dur: 2200, ease: 'out' }, { hold: 600 }],
  },
  // Features, on the Phulkari wedding demo (page offsets measured at 390px wide).
  'ph-gallery': {
    url: '/templates/wedding-phulkari/preview?still=1',
    steps: [{ scrollTo: 4960, dur: 1 }, { hold: 200 }, { scrollTo: 5560, dur: 2200, ease: 'inOut' }, { hold: 200 }],
  },
  'ph-events': {
    url: '/templates/wedding-phulkari/preview?still=1',
    steps: [{ scrollTo: 3650, dur: 1 }, { hold: 200 }, { scrollTo: 4260, dur: 2000, ease: 'inOut' }, { hold: 600 }],
  },
  'ph-rsvp': {
    url: '/templates/wedding-phulkari/preview?still=1',
    steps: [
      { scrollTo: 6190, dur: 1 }, { hold: 200 },
      { type: 'input[id$="-name"]', text: 'Simran', perChar: 70 }, { hold: 200 },
      { click: '[aria-label="One more guest"]' }, { hold: 330 }, { click: '[aria-label="One more guest"]' }, { hold: 330 },
      { scrollTo: 6400, dur: 700, ease: 'inOut' }, { hold: 400 },
    ],
  },
};

// Installed before any page script. Passes through to real time until __vc.freeze().
function virtualClock() {
  const R = {
    raf: window.requestAnimationFrame.bind(window),
    caf: window.cancelAnimationFrame.bind(window),
    st: window.setTimeout.bind(window),
    ct: window.clearTimeout.bind(window),
    si: window.setInterval.bind(window),
    ci: window.clearInterval.bind(window),
    pnow: performance.now.bind(performance),
    Date: window.Date,
  };
  const vc = { frozen: false, now: 0, dateOffset: 0, timers: new Map(), rafs: new Map(), nextId: 1e6, tracked: new WeakSet() };
  window.__vc = vc;
  window.__vcReal = R;
  // Hide the Next dev-tools badge.
  document.addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style');
    st.textContent = 'nextjs-portal{display:none!important}';
    document.head.appendChild(st);
  });
  const nowMs = () => (vc.frozen ? vc.now : R.pnow());
  performance.now = () => nowMs();
  class VDate extends R.Date {
    constructor(...a) {
      if (a.length === 0) super(vc.frozen ? vc.now + vc.dateOffset : R.Date.now());
      else super(...a);
    }
    static now() { return vc.frozen ? Math.floor(vc.now + vc.dateOffset) : R.Date.now(); }
  }
  window.Date = VDate;
  window.requestAnimationFrame = (cb) => {
    if (!vc.frozen) return R.raf(cb);
    const id = vc.nextId++;
    vc.rafs.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id) => { vc.rafs.delete(id); R.caf(id); };
  const addTimer = (fn, ms, args, interval) => {
    const id = vc.nextId++;
    vc.timers.set(id, { fn, due: vc.now + Math.max(0, +ms || 0), args, interval: interval ? Math.max(1, +ms || 0) : 0 });
    return id;
  };
  window.setTimeout = (fn, ms, ...args) => (vc.frozen ? addTimer(fn, ms, args, false) : R.st(fn, ms, ...args));
  window.setInterval = (fn, ms, ...args) => (vc.frozen ? addTimer(fn, ms, args, true) : R.si(fn, ms, ...args));
  window.clearTimeout = (id) => { vc.timers.delete(id); R.ct(id); };
  window.clearInterval = (id) => { vc.timers.delete(id); R.ci(id); };

  const syncAnimations = (dt) => {
    for (const a of document.getAnimations()) {
      if (!vc.tracked.has(a)) {
        vc.tracked.add(a);
        if (a.playState === 'finished') continue;
        a.pause();
        if (a.currentTime == null) a.currentTime = 0;
        continue; // a new animation starts at 0 on the frame it appears
      }
      if (a.playState !== 'paused') continue; // finished or cancelled
      const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity;
      const rate = a.playbackRate || 1;
      const t = (a.currentTime || 0) + dt * rate;
      if (Number.isFinite(end) && t >= end) a.finish();
      else a.currentTime = t;
    }
  };
  vc.freeze = () => {
    if (vc.frozen) return;
    vc.now = R.pnow();
    vc.dateOffset = R.Date.now() - vc.now;
    vc.frozen = true;
    syncAnimations(0);
  };
  vc.step = (dt) => {
    const target = vc.now + dt;
    for (;;) {
      let next = null;
      for (const [id, t] of vc.timers) if (t.due <= target && (!next || t.due < next[1].due)) next = [id, t];
      if (!next) break;
      const [id, t] = next;
      vc.now = Math.max(vc.now, t.due);
      if (t.interval) t.due += t.interval; else vc.timers.delete(id);
      try { typeof t.fn === 'function' ? t.fn(...t.args) : eval(t.fn); } catch (e) { console.error(e); }
    }
    vc.now = target;
    syncAnimations(dt);
    const cbs = [...vc.rafs.values()];
    vc.rafs.clear();
    for (const cb of cbs) { try { cb(vc.now); } catch (e) { console.error(e); } }
    syncAnimations(0); // pick up animations created by this frame's callbacks
  };
  vc.settle = () => new Promise((r) => R.st(r, 0));
}

const EASE = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
};

async function targetY(page, target, offset = 0) {
  if (typeof target === 'number') return target + offset;
  return page.evaluate((sel, off) => {
    // A bare word means "the section about X": try ids, data attributes and class names.
    const cands = /^[a-z-]+$/.test(sel)
      ? [`#${sel}`, `[data-section="${sel}"]`, `section[class*="${sel}"]`, `[class*="-${sel}"]`, `[aria-label*="${sel}" i]`]
      : [sel];
    for (const c of cands) {
      const el = document.querySelector(c);
      if (el) return el.getBoundingClientRect().top + window.scrollY + off;
    }
    throw new Error('No element for ' + sel);
  }, target, offset);
}

async function record(browser, name, clip) {
  const dir = path.join(FRAMES, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log(name, 'pageerror', e.message));
  await page.setViewport(VIEWPORT);
  await page.evaluateOnNewDocument(virtualClock);
  await page.goto(BASE + clip.url, { waitUntil: 'networkidle0', timeout: 180000 });
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Load lazy images now so they are ready when a scroll reaches them (never wait more than 8 s).
    for (const i of document.images) i.loading = 'eager';
    const loads = Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    await Promise.race([loads, new Promise((r) => setTimeout(r, 8000))]);
  });
  console.log(name, 'loaded; recording');
  await new Promise((r) => setTimeout(r, 1500));
  await page.evaluate(() => window.__vc.freeze());
  let n = 0;
  const frame = async () => {
    await page.evaluate((dt) => { window.__vc.step(dt); return window.__vc.settle(); }, DT);
    await page.screenshot({ path: path.join(dir, String(n++).padStart(5, '0') + '.png') });
  };
  for (const s of clip.steps) {
    if (s.click) {
      await page.click(s.click);
    } else if (s.type) {
      await page.focus(s.type);
      for (const ch of s.text) {
        await page.keyboard.type(ch);
        for (let i = 0; i < Math.round((s.perChar || 80) / DT); i++) await frame();
      }
    } else if (s.hold) {
      for (let i = 0; i < Math.round(s.hold / DT); i++) await frame();
    } else if (s.scrollTo !== undefined) {
      const y0 = await page.evaluate(() => window.scrollY);
      const y1 = await targetY(page, s.scrollTo, s.offset || 0);
      const frames = Math.max(1, Math.round((s.dur || 1000) / DT));
      const ease = EASE[s.ease || 'inOut'];
      if (s.dur <= 1) { await page.evaluate((y) => window.scrollTo(0, y), y1); continue; }
      for (let i = 1; i <= frames; i++) {
        await page.evaluate((y) => window.scrollTo(0, y), y0 + (y1 - y0) * ease(i / frames));
        await frame();
      }
    }
  }
  await page.close();
  const mp4 = path.join(OUT, name + '.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-g', '1', '-pix_fmt', 'yuv420p', mp4], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg failed for ' + name);
  console.log(`${name}: ${n} frames -> ${mp4}`);
}

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
  try {
    for (const n of names) {
      if (!CLIPS[n]) throw new Error('Unknown clip ' + n);
      await record(browser, n, CLIPS[n]);
    }
  } finally {
    await browser.close();
  }
})();
