// Temporary: checks the made-up Sakta test page at many window widths, and while the window is resized.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH);
const page_url = pathToFileURL(resolve('sakta-check/index.html')).href;
const out = resolve('shots'); mkdirSync(out, { recursive: true });
const log = [];
const browser = await chromium.launch({ channel: 'chrome' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Everything that sticks out of the window, text cut by its box, and boxes that cover each other.
const measure = () => {
  const vw = document.documentElement.clientWidth;
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '');
  const out = []; const cut = [];
  for (const e of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const b = e.getBoundingClientRect(); if (!b.width) continue;
    if (b.right > vw + 1 || b.left < -1) { if (!e.closest('.phone,.stage-screen') ) out.push(`${name(e)} ${Math.round(b.left)}..${Math.round(b.right)}`); }
    if (/^(H1|H2|H3|P|A|BUTTON|SPAN|B|SMALL|LI)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' ) cut.push(`${name(e)} ${e.scrollWidth}>${e.clientWidth}`);
  }
  // long words wider than their column
  const words = [];
  for (const e of document.querySelectorAll('h1,h2,h3,p,.btn,.block')) {
    const r = document.createRange(); r.selectNodeContents(e);
    const pb = e.parentElement.getBoundingClientRect();
    for (const rr of r.getClientRects()) if (rr.right > pb.right + 2 && rr.width) { words.push(`${name(e)} text to ${Math.round(rr.right)} past ${Math.round(pb.right)}`); break; }
  }
  const box = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  return { vw, scrollW: document.documentElement.scrollWidth, cls: document.documentElement.className, h1: box('h1'), phone: box('.phone'), island: box('#hero-host .island'), stage: box('.sizes-stage'), heroCopy: box('.hero-copy'), out: out.slice(0, 12), cut: cut.slice(0, 12), words: words.slice(0, 12) };
};

const widths = [320, 360, 375, 414, 480, 600, 700, 800, 900, 960, 961, 1024, 1100, 1180, 1280, 1366, 1536, 1920, 2560];
for (const w of widths) {
  const h = w < 700 ? 800 : 900;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => log.push(`${w} pageerror: ${e.message}`));
  await p.goto(page_url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready); await sleep(6500);
  await p.screenshot({ path: `${out}/w${w}-1-fold.png` });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = h, i = 2; y < H && i < 9; y += h * 0.9, i++) { await p.evaluate((yy) => scrollTo(0, yy), y); await sleep(450); await p.screenshot({ path: `${out}/w${w}-${i}-scroll.png` }); }
  log.push(`${w} ${JSON.stringify(await p.evaluate(measure))}`);
  await ctx.close();
}

// Resize while open: big to small and small to big, at the top and inside the pinned section.
async function resize(name, from, to) {
  const ctx = await browser.newContext({ viewport: from, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => log.push(`${name} pageerror: ${e.message}`));
  await p.goto(page_url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await sleep(1500);
  await p.screenshot({ path: `${out}/resize-${name}-1-before.png` });
  await p.setViewportSize(to); await sleep(1200);
  await p.screenshot({ path: `${out}/resize-${name}-2-top.png` });
  const top = await p.evaluate(() => document.getElementById('sizes').getBoundingClientRect().top + scrollY);
  for (const [k, off] of [['a', 0], ['b', 500], ['c', 1000], ['d', 1600]]) { await p.evaluate((y) => scrollTo(0, y), top + off); await sleep(800); await p.screenshot({ path: `${out}/resize-${name}-3-sizes-${k}.png` }); }
  log.push(`resize ${name} ${JSON.stringify(await p.evaluate(measure))} pinSpacers=${await p.evaluate(() => document.querySelectorAll('.pin-spacer').length)}`);
  await ctx.close();
}
await resize('big-to-phone', { width: 1440, height: 900 }, { width: 390, height: 844 });
await resize('phone-to-big', { width: 390, height: 844 }, { width: 1440, height: 900 });
await resize('big-to-tablet', { width: 1440, height: 900 }, { width: 820, height: 1000 });
await browser.close();
writeFileSync(`${out}/log.txt`, log.join('\n') + '\n');
console.log(log.join('\n'));
