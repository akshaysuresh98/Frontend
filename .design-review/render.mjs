#!/usr/bin/env node
// render.mjs: screenshot a page at three widths and measure what a reviewer should look at.
//
// Usage:
//   node render.mjs <url-or-html-file> [--out ./design-review] [--widths 1440,768,390] [--state "#pricing"] [--scheme dark] [--motion]
//                   [--steps steps.json]   (--widths sweep renders 11 widths from 320 to 1920)
//
// Output, in --out:
//   <width>-fold.png   the first screen at that width (what people see before scrolling)
//   <width>-full.png   the whole page, after scrolling through it once
//   report.json        measurements per width
//
// That pass asks the page for reduced motion, so everything must be visible and still. With --motion the page
// moves as it does for most visitors, and the files sit beside the first set: <width>-motion-fold.png,
// <width>-motion-1.png, -2.png and so on (one per screen while scrolling), <width>-motion-full.png and
// report-motion.json. Run both for any page with GSAP or a Unicorn Studio scene.
//
// --steps steps.json walks the page through its states at each width, after the measurements, from a fresh
// load: a JSON list of steps, each one of
//   {"click": "#menu-button"}  a real click, as a person makes it (a click something else covers is reported)
//   {"hover": ".card"}  {"press": "Escape"}  {"wait": 600}  (milliseconds)
//   {"scroll": "#pricing", "offset": 600}  scroll so that element's top is offset px above the screen's top
//   {"scroll": 1200}  scroll to that many px from the top
//   {"resize": [390, 844]}  change the window size while the page is open (a scroll effect set up once for a
//                          wide window often breaks when the window narrows; check both ways)
//   {"shot": "menu-open"}  save <width><-motion>-step-<nn>-menu-open.png
// Use it for menus, dialogs, a demo people click, and each state of a pinned, scroll-driven section: a
// full-page picture shows a pinned section as a long blank gap that nobody sees while scrolling.
//
// It uses a browser library that is already installed (playwright, playwright-core, puppeteer or
// puppeteer-core) and never installs anything. If none is found, or it cannot start a browser, it exits
// with code 3 and says so; the skill then falls back to the agent's own browser or screenshot tool.
// It tries the library's own browser, then an installed Google Chrome or Microsoft Edge, then common
// install paths on macOS, Windows and Linux. Set CHROME_PATH to pick a browser yourself.
//
// Measurements are prompts for review, not verdicts: horizontal overflow, the smallest rendered text,
// distinct font sizes, fonts requested but not available, low-contrast text (any CSS color format,
// with transparency blended), text over images, video, canvas or gradients that needs a manual contrast
// check, text that is still invisible after scrolling, anything that keeps moving with reduced motion on,
// whether the first heading and first action fit the first screen, how many all-caps labels render,
// controls smaller than 24 px, images without a size or that never loaded, and console errors and failed
// requests.

import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const usage = 'Usage: node render.mjs <url-or-html-file> [--out dir] [--widths 1440,768,390|sweep] [--state "#anchor"] [--scheme light|dark] [--motion] [--steps steps.json]';
if (args.includes('-h') || args.includes('--help')) { console.log(usage); process.exit(0); }
const target = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && args[i - 1] !== '--motion'));
if (!target) {
  console.log(usage);
  process.exit(1);
}
const outDir = resolve(opt('--out', './design-review'));
// --widths sweep: the widths between the usual three, where layouts break most (a 6/6 split with a big heading
// just above a breakpoint, a phone wider or narrower than 390).
const SWEEP = '320,375,414,600,768,900,1024,1180,1280,1440,1920';
const widthsArg = opt('--widths', '1440,768,390');
const widths = (widthsArg === 'sweep' ? SWEEP : widthsArg).split(',').map((w) => parseInt(w, 10)).filter(Boolean);
const heights = { default: 900, 768: 1024, 390: 844, 375: 812 };
const state = opt('--state', '');
const scheme = opt('--scheme', 'light') === 'dark' ? 'dark' : 'light';
const motion = args.includes('--motion');
const stepsFile = opt('--steps', '');
let steps = [];
if (stepsFile) {
  try { steps = JSON.parse(readFileSync(resolve(stepsFile), 'utf8')); } catch (e) { console.error(`render: could not read --steps ${stepsFile}: ${e.message}`); process.exit(1); }
  const known = ['click', 'hover', 'press', 'wait', 'scroll', 'resize', 'shot'];
  const bad = Array.isArray(steps) ? steps.filter((st) => !st || typeof st !== 'object' || !Object.keys(st).some((k) => known.includes(k))) : [steps];
  if (!Array.isArray(steps) || bad.length) { console.error(`render: --steps must be a JSON list of steps, each with one of ${known.join(', ')}. Not understood: ${JSON.stringify(bad[0])}`); process.exit(1); }
}
const tag = motion ? '-motion' : '';
const reducedMotion = motion ? 'no-preference' : 'reduce';
const MAX_STOPS = 12; // screenshots per width with --motion
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const url = /^https?:\/\//.test(target) ? target : pathToFileURL(resolve(target)).href;

function loadLibrary() {
  const roots = [process.cwd()];
  try { roots.push(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()); } catch { /* npm not available */ }
  for (const root of roots) {
    const req = createRequire(join(root, 'noop.js'));
    for (const name of ['playwright', 'playwright-core', 'puppeteer', 'puppeteer-core']) {
      try { return { name, lib: req(name) }; } catch { /* try the next one */ }
    }
  }
  return null;
}

// Chrome or Edge that is already installed, so no browser download is needed.
const KNOWN_BROWSERS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/usr/bin/microsoft-edge', '/snap/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
if (process.env.LOCALAPPDATA) KNOWN_BROWSERS.push(join(process.env.LOCALAPPDATA, 'Google', 'Chrome', 'Application', 'chrome.exe'));

// Ways to start a browser, best first: an explicit path, the library's own browser, then installed ones.
function launchPlans() {
  const chromePath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (chromePath) return [{ label: chromePath, opts: { executablePath: chromePath } }];
  return [
    { label: 'the library\'s own browser', opts: {} },
    { label: 'installed Google Chrome', opts: { channel: 'chrome' } },
    { label: 'installed Microsoft Edge', opts: { channel: 'msedge' } },
    ...KNOWN_BROWSERS.filter((p) => existsSync(p)).map((p) => ({ label: p, opts: { executablePath: p } })),
  ];
}

async function launchFirst(launch) {
  const errors = [];
  for (const plan of launchPlans()) {
    try { return { browser: await launch({ headless: true, ...plan.opts }), via: plan.label }; } catch (e) { errors.push(`${plan.label}: ${String(e.message || e).split('\n')[0]}`); }
  }
  throw new Error(`no browser could start. Tried:\n  ${errors.join('\n  ')}`);
}

async function openBrowser(found) {
  if (found.name.startsWith('playwright')) {
    const { browser, via } = await launchFirst((opts) => found.lib.chromium.launch(opts));
    return {
      browser,
      via,
      idle: 'networkidle',
      async page(width, height) {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion, colorScheme: scheme });
        const p = await ctx.newPage();
        p.closeAll = () => ctx.close();
        return p;
      },
    };
  }
  const { browser, via } = await launchFirst((opts) => found.lib.launch(opts));
  return {
    browser,
    via,
    idle: 'networkidle0',
    async page(width, height) {
      const p = await browser.newPage();
      await p.setViewport({ width, height });
      await p.emulateMediaFeatures?.([{ name: 'prefers-reduced-motion', value: reducedMotion }, { name: 'prefers-color-scheme', value: scheme }]);
      p.closeAll = () => p.close();
      return p;
    },
  };
}

const scrollTo = (page, y) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

// Go down the page the way a visitor does, so lazy images load and scroll-triggered content appears.
// Without this, a full-page screenshot shows blank gaps where that content should be.
async function walk(page, atStop) {
  let y = 0, stop = 1;
  for (; stop < 60; stop++) {
    await scrollTo(page, y);
    await pause(motion ? 700 : 150);
    if (atStop) await atStop(stop);
    const { bottom, view } = await page.evaluate(() => ({ bottom: document.documentElement.scrollHeight, view: window.innerHeight }));
    if (y + view >= bottom - 1) break;
    y = Math.min(y + Math.round(view * 0.9), bottom - view);
  }
  // Give images that have started a few seconds to arrive.
  await page.evaluate(() => Promise.race([
    Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.addEventListener('load', r); i.addEventListener('error', r); }))),
    new Promise((r) => setTimeout(r, 4000)),
  ]).then(() => true));
  await scrollTo(page, 0);
  await pause(400);
  return stop;
}

// With reduced motion on, nothing should move by itself: two shots of the same view must match. Looks at the
// first screen and at up to three canvases or videos further down.
async function keepsMoving(page) {
  const spots = await page.evaluate(() => [0, ...[...document.querySelectorAll('canvas, video')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 40 && r.height > 40).slice(0, 3).map((r) => Math.max(0, Math.round(r.top + window.scrollY - 80)))]);
  try {
    for (const y of new Set(spots)) {
      await scrollTo(page, y);
      await pause(500);
      const first = await page.screenshot();
      await pause(600);
      if (Buffer.compare(Buffer.from(first), Buffer.from(await page.screenshot())) !== 0) return true;
    }
    return false;
  } finally { await scrollTo(page, 0); }
}

// Runs inside the page.
function measure() {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  // Any CSS color (hex, rgb, hsl, oklch, lab, color(), named) to sRGB, by letting a canvas resolve it.
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const toRgb = (css) => {
    if (!css || css === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const white = { r: 255, g: 255, b: 255, a: 1 };
  const htmlBg = toRgb(getComputedStyle(document.documentElement).backgroundColor);
  const pageBg = htmlBg.a > 0 ? over(htmlBg, white) : white;
  // Walk up to the first solid background. An image or gradient on the way means the true contrast is unknown.
  const bgOf = (el) => {
    const layers = []; let solid = null;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return { image: true };
      const c = toRgb(cs.backgroundColor);
      if (c.a > 0) { layers.push(c); if (c.a >= 0.99) { solid = e; break; } }
    }
    let bg = layers.length && layers[layers.length - 1].a >= 0.99 ? layers.pop() : pageBg;
    while (layers.length) bg = over(layers.pop(), bg);
    return { color: bg, solid };
  };
  const visible = (e) => (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true }) : getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) !== 0);
  // A canvas, video or picture placed behind text is not its parent, so look for one by position. A solid
  // background that does not hold the picture (a card on top of it) settles the contrast by itself.
  const pictures = [...document.querySelectorAll('canvas, video, img')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => r.width >= 200 && r.height >= 120 && visible(e));
  const overPicture = (node, solid) => {
    const range = document.createRange(); range.selectNodeContents(node);
    const t = range.getBoundingClientRect(); const x = t.left + t.width / 2, y = t.top + t.height / 2;
    return pictures.some(({ e, r }) => x > r.left && x < r.right && y > r.top && y < r.bottom && !(solid && !solid.contains(e)));
  };
  const inFlow = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/absolute|fixed/.test(getComputedStyle(e).position)) return false; return true; };
  const sizes = new Set(); let smallest = 99; const lowContrast = []; const overImage = []; const stillHidden = []; let caps = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement; const text = walker.currentNode.textContent.trim();
    if (!el || !text || seen.has(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); const box = el.getBoundingClientRect();
    if (cs.display === 'none' || box.width === 0 || box.height === 0) continue;
    if (!visible(el)) {
      // It takes up room in the page and nobody can see it: usually a reveal that never ran.
      if (inFlow(el) && !el.closest('[aria-hidden="true"], [inert], [hidden], details:not([open]), .sr-only, .visually-hidden')) stillHidden.push(text.slice(0, 60));
      continue;
    }
    if (el.closest('[aria-hidden="true"], .sr-only, .visually-hidden')) continue;
    const size = parseFloat(cs.fontSize); sizes.add(Math.round(size)); smallest = Math.min(smallest, size);
    if (cs.textTransform === 'uppercase' || (text.length > 5 && text === text.toUpperCase() && /[A-Z]{4,}/.test(text))) caps++;
    const bg = bgOf(el);
    if (bg.image || overPicture(walker.currentNode, bg.solid)) { if (overImage.length < 15) overImage.push({ text: text.slice(0, 60), size }); continue; }
    const fg = over(toRgb(cs.color), bg.color);
    const l1 = lum(fg), l2 = lum(bg.color); const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) lowContrast.push({ text: text.slice(0, 60), ratio: Math.round(ratio * 100) / 100, size });
  }
  const h1 = document.querySelector('h1');
  const action = [...document.querySelectorAll('a, button')].find((e) => { const b = e.getBoundingClientRect(); return b.width > 60 && b.height > 28 && b.top > 0 && !e.closest('nav'); });
  // Is a requested face really available? Compare its text width with two different fallbacks.
  const probe = 'mmmmmmmmmmlli1WQ@#';
  const width = (font) => { ctx.font = font; return ctx.measureText(probe).width; };
  const available = (f) => width(`72px "${f}", monospace`) !== width('72px monospace') || width(`72px "${f}", serif`) !== width('72px serif');
  const generic = /^(serif|sans-serif|monospace|system-ui|cursive|fantasy|emoji|math|ui-[a-z-]+|-apple-system|blinkmacsystemfont|inherit)$/i;
  const requested = new Set([...document.querySelectorAll('body, body *')].slice(0, 4000).map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/['"]/g, '')));
  const notLoaded = [...requested].filter((f) => f && !generic.test(f) && !available(f));
  // Targets smaller than 24 by 24 px (WCAG 2.2 minimum), ignoring links inside running text.
  const smallTargets = [...document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [tabindex]:not([tabindex="-1"])')]
    .filter((e) => { const b = e.getBoundingClientRect(); if (!b.width || !b.height) return false; if (e.tagName === 'A' && getComputedStyle(e).display === 'inline' && e.parentElement && e.parentElement.textContent.trim().length > e.textContent.trim().length + 20) return false; return b.width < 24 || b.height < 24; })
    .slice(0, 15).map((e) => ({ label: (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 40), w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) }));
  const unsizedImages = [...document.images].filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).filter((i) => getComputedStyle(i).aspectRatio === 'auto').length;
  const brokenImages = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src).slice(0, 10);
  const imagesNotLoaded = [...document.images].filter((i) => !i.complete && i.getBoundingClientRect().width > 0).length;
  const canvases = document.querySelectorAll('canvas').length;
  const webgl2 = (() => { try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; } })();
  return {
    viewport: { width: vw, height: vh },
    horizontalOverflow: document.documentElement.scrollWidth > vw + 1,
    pageHeight: document.documentElement.scrollHeight,
    screens: Math.round((document.documentElement.scrollHeight / vh) * 10) / 10,
    smallestTextPx: smallest === 99 ? null : smallest,
    distinctFontSizes: [...sizes].sort((a, b) => a - b),
    fontsNotLoaded: notLoaded,
    lowContrastText: lowContrast.slice(0, 15),
    lowContrastCount: lowContrast.length,
    textOverImageOrGradient: overImage,
    textStillHidden: stillHidden.slice(0, 15),
    textStillHiddenCount: stillHidden.length,
    allCapsTextBlocks: caps,
    smallTargets,
    unsizedImages,
    brokenImages,
    imagesNotLoaded,
    canvases,
    webgl2,
    title: document.title,
    firstHeadingInFirstScreen: h1 ? h1.getBoundingClientRect().bottom <= vh : null,
    firstActionInFirstScreen: action ? action.getBoundingClientRect().bottom <= vh : null,
  };
}

// What sits on top at the middle of an element, for a click that something else covers.
const coverOf = (sel) => {
  const e = document.querySelector(sel); if (!e) return null;
  const b = e.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
  const top = document.elementFromPoint(x, y);
  if (!top || top === e || e.contains(top)) return null;
  return `${top.tagName.toLowerCase()}${top.id ? '#' + top.id : ''}${typeof top.className === 'string' && top.className ? '.' + top.className.trim().split(/\s+/).join('.') : ''}`;
};

// Walk the page through the states listed in --steps, from a fresh load.
async function runSteps(page, w) {
  const results = [];
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; return true; });
  await pause(400);
  let n = 0;
  for (const st of steps) {
    const r = { step: st, ok: true };
    try {
      if (st.click) {
        const found = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return false; e.scrollIntoView({ block: 'center' }); return true; }, st.click);
        if (!found) { r.ok = false; r.note = 'nothing on the page matches this selector'; }
        else {
          await pause(150);
          const cover = await page.evaluate(coverOf, st.click);
          if (cover) { r.ok = false; r.note = `a person could not click it: ${cover} covers it`; }
          else await Promise.race([page.click(st.click), pause(5000).then(() => { throw new Error('the click did not finish in 5 s'); })]);
        }
      } else if (st.hover) {
        await page.hover(st.hover);
      } else if (st.press) {
        await page.keyboard.press(st.press);
      } else if (st.wait) {
        await pause(Math.min(Number(st.wait) || 0, 10000));
      } else if (st.resize) {
        const [rw, rh] = Array.isArray(st.resize) ? st.resize : [st.resize, heights[st.resize] || heights.default];
        if (page.setViewportSize) await page.setViewportSize({ width: rw, height: rh }); else await page.setViewport({ width: rw, height: rh });
        await pause(800);
        r.overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
        if (r.overflow) { r.ok = false; r.note = `the page is wider than the window after resizing to ${rw} px`; }
      } else if (st.scroll !== undefined) {
        await page.evaluate(({ to, offset }) => {
          if (typeof to === 'number') { scrollTo(0, to); return; }
          const e = document.querySelector(to); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY + (offset || 0));
        }, { to: st.scroll, offset: st.offset || 0 });
        await pause(500);
      }
      if (st.shot) {
        n += 1;
        const name = String(st.shot).replace(/[^a-z0-9-]+/gi, '-').slice(0, 40);
        r.file = `${w}${tag}-step-${String(n).padStart(2, '0')}-${name}.png`;
        await page.screenshot({ path: join(outDir, r.file) });
      }
    } catch (e) { r.ok = false; r.note = String(e.message || e).split('\n')[0]; }
    results.push(r);
  }
  return results;
}

async function main() {
  const found = loadLibrary();
  if (!found) {
    console.error('render: no browser library found (playwright, playwright-core, puppeteer, puppeteer-core).');
    console.error('To enable screenshots once: npm install -g playwright-core (it uses your installed Chrome or Edge; no browser download).');
    console.error('Use the agent\'s own browser or screenshot tool instead. If none can open the page, offer "Render on GitHub, after a yes" in references/visual-qa.md, then "When nothing can render".');
    process.exit(3);
  }
  let session;
  try { session = await openBrowser(found); } catch (e) {
    console.error(`render: ${found.name} is installed, but ${String(e.message || e)}`);
    console.error('Install Google Chrome or Microsoft Edge, or set CHROME_PATH to a Chrome or Chromium executable, or use the agent\'s own browser tool.');
    console.error('If no browser can open the page, offer "Render on GitHub, after a yes" in references/visual-qa.md, then "When nothing can render".');
    process.exit(3);
  }
  mkdirSync(outDir, { recursive: true });
  console.log(`render: using ${found.name} with ${session.via}`);
  const report = { url, library: found.name, browser: session.via, scheme, reducedMotion: !motion, takenAt: new Date().toISOString(), widths: {} };
  try {
    for (const w of widths) {
      const page = await session.page(w, heights[w] || heights.default);
      const consoleErrors = []; const failedRequests = [];
      page.on('console', (m) => { if (m.type() === 'error' && consoleErrors.length < 10) consoleErrors.push(m.text().slice(0, 200)); });
      page.on('pageerror', (e) => { if (consoleErrors.length < 10) consoleErrors.push(String(e.message || e).slice(0, 200)); });
      page.on('requestfailed', (r) => { if (failedRequests.length < 10) failedRequests.push(r.url().slice(0, 200)); });
      page.on('response', (r) => { if (r.status() >= 400 && failedRequests.length < 10) failedRequests.push(`${r.status()} ${r.url().slice(0, 200)}`); });
      await page.goto(url, { waitUntil: session.idle, timeout: 45000 }).catch(() => page.goto(url, { waitUntil: 'load', timeout: 45000 }));
      await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; return true; });
      if (state) await page.evaluate((s) => { const el = document.querySelector(s); if (el) el.scrollIntoView(); }, state);
      await pause(400);
      await page.screenshot({ path: join(outDir, `${w}${tag}-fold.png`) });
      // With --motion, keep one screenshot per screen on the way down: what a visitor sees at each stop.
      const stops = await walk(page, motion ? (stop) => (stop <= MAX_STOPS ? page.screenshot({ path: join(outDir, `${w}${tag}-${stop}.png`) }) : null) : null);
      await page.screenshot({ path: join(outDir, `${w}${tag}-full.png`), fullPage: true });
      report.widths[w] = { ...(await page.evaluate(measure)), scrollStops: stops, consoleErrors, failedRequests };
      if (!motion) report.widths[w].movesWithReducedMotion = await keepsMoving(page);
      report.widths[w].pinnedSections = await page.evaluate(() => document.querySelectorAll('.pin-spacer, [data-pin]').length);
      if (steps.length) report.widths[w].steps = await runSteps(page, w);
      await page.closeAll();
    }
  } finally {
    await session.browser.close();
  }
  const reportName = `report${tag}.json`;
  writeFileSync(join(outDir, reportName), JSON.stringify(report, null, 2));
  for (const [w, r] of Object.entries(report.widths)) {
    const flags = [];
    if (r.horizontalOverflow) flags.push('horizontal overflow');
    if (r.smallestTextPx !== null && r.smallestTextPx < 12) flags.push(`text at ${r.smallestTextPx}px`);
    if (r.distinctFontSizes.length > 9) flags.push(`${r.distinctFontSizes.length} font sizes`);
    if (r.fontsNotLoaded.length) flags.push(`fonts not loaded: ${r.fontsNotLoaded.join(', ')}`);
    if (r.lowContrastCount) flags.push(`${r.lowContrastCount} low-contrast text blocks`);
    if (r.firstHeadingInFirstScreen === false) flags.push('first heading below the first screen');
    if (r.firstActionInFirstScreen === false) flags.push('first action below the first screen');
    if (r.allCapsTextBlocks >= 3) flags.push(`${r.allCapsTextBlocks} all-caps blocks`);
    if (r.textOverImageOrGradient.length) flags.push(`${r.textOverImageOrGradient.length} text blocks over a picture, canvas or gradient (check contrast by eye)`);
    if (r.textStillHiddenCount) flags.push(`${r.textStillHiddenCount} text blocks still invisible after scrolling (a reveal that never ran, or a closed panel): "${r.textStillHidden[0]}"`);
    if (motion && r.scrollStops > MAX_STOPS) flags.push(`${r.scrollStops} scroll positions, and only the first ${MAX_STOPS} have a screenshot`);
    if (r.movesWithReducedMotion) flags.push('something keeps moving with reduced motion on');
    if (r.canvases && !r.webgl2) flags.push('WebGL 2 is off in this browser, so a scene looks blank here; check it in a normal browser');
    if (r.smallTargets.length) flags.push(`${r.smallTargets.length} controls under 24 px`);
    if (r.unsizedImages) flags.push(`${r.unsizedImages} images without a size`);
    if (r.brokenImages.length) flags.push(`${r.brokenImages.length} broken images`);
    if (r.imagesNotLoaded) flags.push(`${r.imagesNotLoaded} images never loaded`);
    if (r.consoleErrors.length) flags.push(`${r.consoleErrors.length} console errors`);
    if (r.failedRequests.length) flags.push(`${r.failedRequests.length} failed requests`);
    if (!r.title) flags.push('no page title');
    if (r.pinnedSections) flags.push('a pinned or sticky section: the full-page picture shows it as a long blank gap that is not there while scrolling, so judge it from --steps or --motion pictures');
    const failedSteps = r.steps ? r.steps.filter((x) => !x.ok) : [];
    if (failedSteps.length) flags.push(`${failedSteps.length} of ${r.steps.length} steps failed: ${failedSteps.map((x) => `${JSON.stringify(x.step)} (${x.note})`).join('; ')}`);
    console.log(`${w}px: ${r.screens} screens tall. ${flags.length ? flags.join('; ') : 'no measured problems'}`);
    if (r.steps) console.log(`${w}px steps: ${r.steps.length - failedSteps.length} of ${r.steps.length} ran, ${r.steps.filter((x) => x.file).length} pictures (${w}${tag}-step-*.png).`);
  }
  console.log(`Screenshots and ${reportName} in ${outDir}. Now look at every screenshot before judging.`);
  if (!existsSync(join(outDir, `${widths[0]}${tag}-fold.png`))) process.exit(1);
}

main().catch((e) => { console.error(`render: ${e.message || e}`); process.exit(1); });
