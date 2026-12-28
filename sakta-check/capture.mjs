// Temporary: renders the made-up Sakta test page in the Chrome already on the runner. Not part of the skill.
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
async function run(name, viewport, motion) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: viewport.width < 500 ? 2 : 1, reducedMotion: motion, hasTouch: viewport.width < 500, isMobile: viewport.width < 500 });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push(`${name} console ${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => log.push(`${name} pageerror: ${e.message}`));
  await p.goto(page_url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const shot = (n, full = false) => p.screenshot({ path: `${out}/${name}-${n}.png`, fullPage: full });
  await sleep(150); await shot('01-load');
  await sleep(1600); await shot('02-compact');
  // stop the demo, open the island, tick once
  await p.click('#hero-host .toggle'); await sleep(900); await shot('03-open');
  await p.click('#hero-host [data-tick]'); await sleep(250); await shot('04-tick-mid'); await sleep(900); await shot('05-ticked');
  // measurements
  const m = await p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    const small = [...document.querySelectorAll('a,button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.width < 44 || b.height < 44); }).map((e) => `${e.tagName} ${e.className || e.textContent.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`);
    return { scrollW: document.documentElement.scrollWidth, innerW: innerWidth, island: r('#hero-host .island'), tick: r('#hero-host [data-tick]'), toggle: r('#hero-host .toggle'), phone: r('.phone'), h1: r('h1'), small, htmlClass: document.documentElement.className };
  });
  log.push(`${name} ${JSON.stringify(m)}`);
  // walk the page: the pinned section's three states, then the rest
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const sizesTop = await p.evaluate(() => document.getElementById('sizes').getBoundingClientRect().top + scrollY);
  for (const [k, off] of [['a', 100], ['b', 600], ['c', 1100], ['d', 1700]]) {
    await p.evaluate((y) => scrollTo(0, y), sizesTop + off); await sleep(900); await shot(`06-sizes-${k}`);
  }
  for (let y = 0, i = 0; y < H; y += viewport.height * 0.9, i++) { await p.evaluate((yy) => scrollTo(0, yy), y); await sleep(350); await shot(`07-scroll-${String(i).padStart(2, '0')}`); }
  await p.evaluate(() => scrollTo(0, 0)); await sleep(400);
  await shot('08-full', true);
  // dialog
  await p.click('header [data-open]'); await sleep(400); await shot('09-dialog');
  await ctx.close();
}
await run('desktop', { width: 1440, height: 900 }, 'no-preference');
await run('desktop-reduced', { width: 1440, height: 900 }, 'reduce');
await run('phone', { width: 390, height: 844 }, 'no-preference');
await run('phone-reduced', { width: 390, height: 844 }, 'reduce');
await run('tablet', { width: 768, height: 1024 }, 'no-preference');
await browser.close();
writeFileSync(`${out}/log.txt`, log.join('\n') + '\n');
console.log(log.join('\n'));
