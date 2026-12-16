#!/usr/bin/env node
// render.mjs: screenshot a page at three widths and measure what a reviewer should look at.
//
// Usage:
//   node render.mjs <url-or-html-file> [--out ./design-review] [--widths 1440,768,390] [--state "#pricing"]
//
// Output, in --out:
//   <width>-fold.png   the first screen at that width (what people see before scrolling)
//   <width>-full.png   the whole page
//   report.json        measurements per width
//
// It uses a browser library that is already installed (playwright, playwright-core, puppeteer or
// puppeteer-core) and never installs anything. If none is found it exits with code 3 and says so;
// the skill then falls back to the agent's own browser or screenshot tool.
//
// Measurements are prompts for review, not verdicts: horizontal overflow, the smallest rendered text,
// distinct font sizes, fonts requested but not loaded, low-contrast text, whether the first heading and
// first action fit the first screen, and how many all-caps labels render.

import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback; };
const target = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!target) {
  console.log('Usage: node render.mjs <url-or-html-file> [--out dir] [--widths 1440,768,390] [--state "#anchor"]');
  process.exit(1);
}
const outDir = resolve(opt('--out', './design-review'));
const widths = opt('--widths', '1440,768,390').split(',').map((w) => parseInt(w, 10)).filter(Boolean);
const heights = { default: 900, 768: 1024, 390: 844, 375: 812 };
const state = opt('--state', '');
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

async function openBrowser(found) {
  const chromePath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (found.name.startsWith('playwright')) {
    const opts = chromePath ? { executablePath: chromePath } : {};
    const browser = await found.lib.chromium.launch(opts);
    return {
      browser,
      async page(width, height) {
        const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
        return ctx.newPage();
      },
    };
  }
  const browser = await found.lib.launch(chromePath ? { executablePath: chromePath } : {});
  return {
    browser,
    async page(width, height) {
      const p = await browser.newPage();
      await p.setViewport({ width, height });
      await p.emulateMediaFeatures?.([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      return p;
    },
  };
}

// Runs inside the page.
function measure() {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] === undefined ? 1 : p[3] }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.9) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const sizes = new Set(); let smallest = 99; const lowContrast = []; let caps = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement; const text = walker.currentNode.textContent.trim();
    if (!el || !text || seen.has(el)) continue; seen.add(el);
    const cs = getComputedStyle(el); const box = el.getBoundingClientRect();
    if (cs.visibility === 'hidden' || cs.display === 'none' || box.width === 0 || box.height === 0) continue;
    const size = parseFloat(cs.fontSize); sizes.add(Math.round(size)); smallest = Math.min(smallest, size);
    if (cs.textTransform === 'uppercase' || (text.length > 5 && text === text.toUpperCase() && /[A-Z]{4,}/.test(text))) caps++;
    const fg = parse(cs.color); if (!fg) continue;
    const l1 = lum(fg), l2 = lum(bgOf(el)); const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) lowContrast.push({ text: text.slice(0, 60), ratio: Math.round(ratio * 100) / 100, size });
  }
  const h1 = document.querySelector('h1');
  const action = [...document.querySelectorAll('a, button')].find((e) => { const b = e.getBoundingClientRect(); return b.width > 60 && b.height > 28 && b.top > 0 && !e.closest('nav'); });
  const requested = new Set([...document.querySelectorAll('*')].slice(0, 4000).map((e) => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/['"]/g, '')));
  const notLoaded = [...requested].filter((f) => f && !/^(serif|sans-serif|monospace|system-ui|ui-[a-z-]+|-apple-system|inherit)$/i.test(f) && !document.fonts.check(`16px "${f}"`));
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
    allCapsTextBlocks: caps,
    firstHeadingInFirstScreen: h1 ? h1.getBoundingClientRect().bottom <= vh : null,
    firstActionInFirstScreen: action ? action.getBoundingClientRect().bottom <= vh : null,
  };
}

async function main() {
  const found = loadLibrary();
  if (!found) {
    console.error('render: no browser library found (playwright, playwright-core, puppeteer, puppeteer-core).');
    console.error('Use the agent\'s own browser or screenshot tool instead, or report that no rendered check was possible.');
    process.exit(3);
  }
  let session;
  try { session = await openBrowser(found); } catch (e) {
    console.error(`render: ${found.name} is installed but could not start a browser: ${String(e.message || e).split('\n')[0]}`);
    console.error('Set CHROME_PATH to an installed Chrome or Chromium, or use the agent\'s own browser tool.');
    process.exit(3);
  }
  mkdirSync(outDir, { recursive: true });
  const report = { url, library: found.name, takenAt: new Date().toISOString(), widths: {} };
  try {
    for (const w of widths) {
      const page = await session.page(w, heights[w] || heights.default);
      await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => page.goto(url, { waitUntil: 'load', timeout: 45000 }));
      await page.evaluate(async () => { if (document.fonts) await document.fonts.ready; return true; });
      if (state) await page.evaluate((s) => { const el = document.querySelector(s); if (el) el.scrollIntoView(); }, state);
      await new Promise((r) => setTimeout(r, 400));
      await page.screenshot({ path: join(outDir, `${w}-fold.png`) });
      await page.screenshot({ path: join(outDir, `${w}-full.png`), fullPage: true });
      report.widths[w] = await page.evaluate(measure);
      await page.close();
    }
  } finally {
    await session.browser.close();
  }
  writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));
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
    console.log(`${w}px: ${r.screens} screens tall. ${flags.length ? flags.join('; ') : 'no measured problems'}`);
  }
  console.log(`Screenshots and report.json in ${outDir}. Now look at every screenshot before judging.`);
  if (!existsSync(join(outDir, `${widths[0]}-fold.png`))) process.exit(1);
}

main().catch((e) => { console.error(`render: ${e.message || e}`); process.exit(1); });
