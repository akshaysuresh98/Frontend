#!/usr/bin/env node
// slop-scan.mjs: a dependency-free static scan for template defaults and craft problems.
//
// Usage:
//   node slop-scan.mjs <file-or-folder> [more paths] [--json] [--strict]
//
// It reads HTML, CSS, JSX/TSX, Vue, Svelte and Astro files and reports three tiers:
//   floor   - usability problems that should block delivery
//   reflex  - defaults that generated pages fall into; keep one only with a written reason
//   craft   - system drift and engineering slips (too many sizes, radii or off-scale spacing,
//             `transition: all`, images without dimensions, animation that forces layout)
//
// It also checks GSAP code and Unicorn Studio scenes against references/motion-and-graphics.md. Scan the
// whole page or project for those: a reduced-motion check in one file covers the others in the same run.
//
// A reflex or craft finding is waived when the source holds a reason for it, in any comment (floor findings never are):
//   <!-- design-reason: caps-labels: the airline-ticket direction uses printed caps codes -->
//   /* design-reason: mono-labels: the product is a terminal tool */
//
// Exit codes: 0 report printed; 2 with --strict when floor or unwaived reflex findings exist;
// 1 when nothing could be read.
//
// This is a heuristic. A clean scan does not mean the design is good, and a finding is a
// question to answer, not proof of a defect. Always pair it with a rendered review.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const EXTENSIONS = new Set(['.html', '.htm', '.css', '.scss', '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro', '.mdx']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.output', 'coverage', 'vendor']);

// Typefaces that appear on generated pages regardless of subject. Not banned: a choice needs a reason.
const REFLEX_FONTS = [
  'Inter', 'Geist', 'Geist Mono', 'Instrument Serif', 'Fraunces', 'Playfair Display', 'Space Grotesk',
  'Space Mono', 'DM Sans', 'DM Serif Display', 'Bricolage Grotesque', 'IBM Plex Mono', 'JetBrains Mono',
  'Manrope', 'Plus Jakarta Sans', 'Outfit', 'Sora', 'Syne', 'Cormorant Garamond', 'Newsreader'
];
const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace',
  'cursive', 'fantasy', 'inherit', 'initial', 'unset', '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'roboto',
  'helvetica', 'helvetica neue', 'arial', 'georgia', 'times', 'times new roman', 'menlo', 'monaco', 'consolas', 'courier new', 'var']);

function parseArgs(argv) {
  const opts = { json: false, strict: false, paths: [] };
  for (const a of argv) {
    if (a === '--json') opts.json = true;
    else if (a === '--strict') opts.strict = true;
    else if (a === '-h' || a === '--help') opts.help = true;
    else opts.paths.push(a);
  }
  return opts;
}

function collect(path, out) {
  let st;
  try { st = statSync(path); } catch { return; }
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
      collect(join(path, name), out);
    }
  } else if (EXTENSIONS.has(extname(path).toLowerCase()) && !/\.min\.(?:js|css)$/i.test(path) && st.size < 2_000_000) {
    out.push(path);
  }
}

// Every class list in a file, with where it starts: class="..." and className="...", className={`...`},
// and the string literals passed to the usual class helpers (cn, clsx, classnames, twMerge, cva, tv).
export function classStrings(text) {
  const out = [];
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*(["'])([^"']*)\1/g)) out.push({ index: m.index + m[0].indexOf(m[2]), value: m[2] });
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*\{\s*`([^`]*)`/g)) out.push({ index: m.index + m[0].indexOf(m[1]), value: m[1].replace(/\$\{[^}]*\}/g, ' ') });
  for (const m of text.matchAll(/\b(?:cn|clsx|classnames|classNames|twMerge|twJoin|cva|tv)\s*\(/g)) {
    const open = m.index + m[0].length - 1;
    const close = closingBracket(text, open, Math.min(text.length, open + 2000));
    const args = text.slice(open + 1, close > open ? close : open + 1);
    for (const lit of args.matchAll(/(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g)) out.push({ index: open + 1 + lit.index + 1, value: lit[2].replace(/\$\{[^}]*\}/g, ' ') });
  }
  return out;
}

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index && i < text.length; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.slice(0, 3).split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  if (h.length !== 6) return null;
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

const colorTests = {
  // Warm off-white paper: very light, low saturation, red/yellow hue.
  'cream-paper': ([r, g, b]) => { const [h, s, l] = rgbToHsl([r, g, b]); return l > 0.88 && l < 0.975 && s > 0.12 && h >= 25 && h <= 60; },
  // Near-black that is not black, used to look designed.
  'tinted-black': ([r, g, b]) => { const m = Math.max(r, g, b); return m > 0 && m <= 0x24; },
  // Terracotta / warm clay accent.
  'terracotta-accent': ([r, g, b]) => { const [h, s, l] = rgbToHsl([r, g, b]); return h >= 8 && h <= 25 && s > 0.45 && l > 0.45 && l < 0.7; },
  // Acid green or vermilion single accent.
  'acid-accent': ([r, g, b]) => { const [h, s, l] = rgbToHsl([r, g, b]); return s > 0.85 && l > 0.45 && l < 0.65 && ((h >= 70 && h <= 100) || (h >= 8 && h <= 18)); },
};

function stripComments(text) {
  // Blank out comments but keep their length and line breaks, so reported line numbers stay right.
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  return text.replace(/<!--[\s\S]*?-->/g, blank).replace(/\/\*[\s\S]*?\*\//g, blank);
}

// Where the bracket at "open" closes, or -1 when it is still open at "end".
function closingBracket(text, open, end) {
  let depth = 0;
  for (let i = open; i < end; i++) {
    if ('([{'.includes(text[i])) depth++;
    else if (')]}'.includes(text[i]) && --depth === 0) return i;
  }
  return -1;
}

// The arguments of a call, from its opening bracket to the matching one.
function callArguments(text, open) {
  const end = Math.min(text.length, open + 3000);
  const close = closingBracket(text, open, end);
  return text.slice(open, close < 0 ? end : close + 1);
}

// Is this position inside a loop, so that one line of code runs for many elements?
function inLoop(text, index) {
  const from = Math.max(0, index - 1500);
  for (const m of text.slice(from, index).matchAll(/\bforEach\s*\(|\.map\s*\(|\bfor\s*\(/g)) {
    const open = from + m.index + m[0].length - 1;
    const close = closingBracket(text, open, index);
    if (close < 0) return true;
    if (!/^for\s*\($/.test(m[0])) continue;
    const body = close + 1 + text.slice(close + 1, index).search(/\S/);
    if (text[body] === '{' && closingBracket(text, body, index) < 0) return true;
  }
  return false;
}

function textNodes(html) {
  // Rough visible text: drop scripts, styles and tags.
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  const noCode = html.replace(/<script[\s\S]*?<\/script>/gi, blank).replace(/<style[\s\S]*?<\/style>/gi, blank);
  const out = [];
  const re = />([^<>]+)</g;
  let m;
  while ((m = re.exec(noCode))) {
    const t = m[1].replace(/\s+/g, ' ').trim();
    if (t && !/^[{}()[\];=]+$/.test(t)) out.push({ text: t, index: m.index });
  }
  return out;
}

function scanFile(file, findings, system) {
  const raw = readFileSync(file, 'utf8');
  const reasons = new Set();
  for (const m of raw.matchAll(/design-reason:\s*([a-z0-9-]+)\s*:/gi)) reasons.add(m[1].toLowerCase());
  const text = stripComments(raw);
  const rel = file;
  const add = (id, tier, index, sample, why) => {
    findings.push({ id, tier, file: rel, line: lineOf(raw, index), sample: String(sample).slice(0, 90), why, waived: tier !== 'floor' && reasons.has(id) });
  };
  const isMarkup = /\.(html?|jsx|tsx|vue|svelte|astro|mdx)$/i.test(file);

  // Fonts in use.
  for (const m of text.matchAll(/font-family\s*:\s*([^;}"\n]+)/gi)) {
    const families = m[1].split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
    // The first named family is the one in use; later names are fallbacks.
    const primary = families.find((f) => !GENERIC_FAMILIES.has(f.toLowerCase()) && !f.toLowerCase().startsWith('var('));
    if (primary && primary === families[0]) system.families.add(primary);
    if (families.some((f) => /mono/i.test(f))) system.monoUses.push({ file: rel, index: m.index, sample: m[0] });
  }
  // Fonts set through custom properties, for example --font-display: "Fraunces", serif;
  for (const m of text.matchAll(/--font[a-z0-9-]*\s*:\s*([^;}\n]+)/gi)) {
    const first = m[1].split(',')[0].trim().replace(/^['"]|['"]$/g, '');
    if (first && !GENERIC_FAMILIES.has(first.toLowerCase()) && !first.toLowerCase().startsWith('var(') && !/^[0-9.]/.test(first)) system.families.add(first);
  }
  // Fonts loaded with next/font, for example import { Inter, Geist_Mono } from 'next/font/google';
  for (const m of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"](?:next\/font\/google|@next\/font\/google)['"]/g)) {
    for (const name of m[1].split(',')) {
      const fam = name.split(/\s+as\s+/)[0].trim().replace(/_/g, ' ');
      if (fam) { system.families.add(fam); if (/mono/i.test(fam)) system.monoUses.push({ file: rel, index: m.index, sample: fam }); }
    }
  }
  for (const m of text.matchAll(/fonts\.googleapis\.com\/css2?\?([^"'\s>]+)/gi)) {
    for (const fam of m[1].matchAll(/family=([^:&;]+)/g)) system.families.add(decodeURIComponent(fam[1].replace(/\+/g, ' ')));
  }
  for (const m of text.matchAll(/\bfont-mono\b/g)) system.monoUses.push({ file: rel, index: m.index, sample: 'font-mono' });

  // Font sizes, radii, spacing.
  // Plain sizes, the smallest value inside clamp() or min() for fluid type, and Tailwind's text-[11px].
  for (const m of text.matchAll(/(?:font-size\s*:\s*(?:(?:clamp|min)\(\s*)?|\btext-\[)([0-9.]+)(px|rem)/gi)) {
    const px = m[2].toLowerCase() === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
    system.sizes.add(Math.round(px));
    if (px < 12) add('small-text', 'floor', m.index, m[0], 'Text under 12px is hard to read; keep readable text at 14px or more and legal or meta text at 12px minimum.');
  }
  // A size made only of viewport units does not grow when a person zooms text. Mixing in rem fixes it.
  // Also Tailwind's text-[12vw] and the text sizes a Tailwind v4 @theme block defines (--text-hero: 9vw).
  for (const m of text.matchAll(/(?:font-size|--text-[a-z0-9-]+|--font-size-[a-z0-9-]+)\s*:\s*([^;}"\n]+)|\btext-\[([^\]\s]+)\]/gi)) {
    const v = m[1] || m[2] || '';
    if (/[0-9]v(?:w|h|min|max)\b/i.test(v) && !/[0-9.](?:rem|em|px)\b/i.test(v)) {
      add('vw-only-type', 'floor', m.index, m[0].trim(), 'Font size set only in viewport units does not grow with browser text zoom. Add a rem part, for example clamp(2rem, 1rem + 4vw, 4.5rem).');
    }
  }
  for (const m of text.matchAll(/border-radius\s*:\s*([^;}"\n]+)/gi)) system.radii.add(m[1].trim());
  for (const m of text.matchAll(/(?:^|[;\s{"'])(?:margin|padding|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*([^;}"\n]+)/gi)) {
    for (const v of m[1].matchAll(/(-?[0-9.]+)px/g)) {
      const n = Math.abs(parseFloat(v[1]));
      if (n > 2 && n % 4 !== 0) system.offScale.push({ file: rel, index: m.index, value: v[0] });
    }
  }

  // Shadows.
  for (const m of text.matchAll(/box-shadow\s*:[^;}"\n]*rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0?\.1\d*\s*\)/gi)) system.softShadows.push({ file: rel, index: m.index });

  // Gradients that wash purple into blue.
  for (const m of text.matchAll(/linear-gradient\(([^)]*\)?[^)]*)\)/gi)) {
    const hues = [...m[1].matchAll(/#[0-9a-f]{3,8}\b/gi)].map((h) => hexToRgb(h[0])).filter(Boolean).map((c) => rgbToHsl(c)[0]);
    const purple = hues.some((h) => h >= 255 && h <= 300), blue = hues.some((h) => h >= 195 && h < 255);
    if (purple && blue) add('purple-blue-gradient', 'reflex', m.index, m[0], 'A purple-to-blue wash is the default "tech" gradient. Use color that comes from the subject, or none.');
  }
  // The same wash in Tailwind classes, for example from-purple-500 to-blue-500.
  for (const m of text.matchAll(/["'`]([^"'`]*\bfrom-[^"'`]*)["'`]/g)) {
    if (/\b(?:from|via|to)-(?:purple|violet)-\d/.test(m[1]) && /\b(?:from|via|to)-(?:blue|sky|indigo)-\d/.test(m[1])) add('purple-blue-gradient', 'reflex', m.index, m[1].trim(), 'A purple-to-blue wash is the default "tech" gradient. Use color that comes from the subject, or none.');
  }

  // Colors.
  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    // Skip fragment links and SVG references such as href="#bad" or url(#cafe), which are ids, not colors.
    if (/(?:href\s*=\s*["']?|url\(\s*["']?|xlink:href\s*=\s*["']?)$/i.test(text.slice(Math.max(0, m.index - 16), m.index))) continue;
    const rgb = hexToRgb(m[0]);
    if (!rgb) continue;
    for (const [id, test] of Object.entries(colorTests)) if (test(rgb)) system.colors[id].push({ file: rel, index: m.index, hex: m[0] });
  }

  // Uppercase labels.
  for (const m of text.matchAll(/text-transform\s*:\s*uppercase/gi)) system.caps.push({ file: rel, index: m.index, sample: m[0] });
  // Class lists, also when they are built with cn(), clsx(), twMerge(), cva() or a template literal.
  for (const c of classStrings(text)) for (const u of c.value.matchAll(/(?:^|\s)(?:[a-z0-9-]+:)*uppercase(?=\s|$)/g)) system.caps.push({ file: rel, index: c.index + u.index, sample: 'uppercase class' });

  // Gradient-filled text.
  for (const m of text.matchAll(/(?:-webkit-)?background-clip\s*:\s*text|\bbg-clip-text\b/gi)) {
    add('gradient-text', 'reflex', m.index, m[0], 'Gradient-filled text is a stock flourish and often fails contrast at one end. Use one solid color; let size and weight carry emphasis.');
  }

  // A thick colored stripe down one side of a rounded box.
  for (const m of text.matchAll(/\{[^{}]*\}/g)) {
    const block = m[0];
    const stripe = block.match(/border-(?:left|right|inline-start|inline-end)\s*:\s*([0-9.]+)px\s+solid/i);
    if (stripe && parseFloat(stripe[1]) >= 3 && /border-radius\s*:\s*(?!0[;\s}])/i.test(block)) {
      add('side-stripe', 'reflex', m.index, stripe[0], 'A thick colored bar down one side of a rounded box is a template callout. Use a heading, an icon with a label, or a tinted fill.');
    }
  }
  for (const m of text.matchAll(/class(?:Name)?=["'][^"']*\bborder-[lrse]-(?:[4-8])\b[^"']*\brounded[^"']*["']|class(?:Name)?=["'][^"']*\brounded[^"']*\bborder-[lrse]-(?:[4-8])\b[^"']*["']/g)) {
    add('side-stripe', 'reflex', m.index, 'side border on a rounded box', 'A thick colored bar down one side of a rounded box is a template callout. Use a heading, an icon with a label, or a tinted fill.');
  }

  // transition: all animates layout properties by accident and makes every change slow.
  for (const m of text.matchAll(/transition(?:-property)?\s*:\s*all\b|\btransition-all\b/gi)) {
    add('transition-all', 'craft', m.index, m[0], 'transition: all animates every property that changes, including layout ones, and makes state changes feel slow. List the properties that should move, usually transform and opacity.');
  }

  // Animation and interactive graphics (references/motion-and-graphics.md).
  const code = text.replace(/(^|\s)\/\/[^\n]*/g, (s) => s.replace(/[^\n]/g, ' ')); // without line comments, same positions
  for (const m of code.matchAll(/\bgsap\s*\.\s*(?:to|from|fromTo|timeline|quickTo)\s*\(/g)) system.moves.push({ file: rel, index: m.index, sample: m[0] });
  for (const m of code.matchAll(/\bdata-us-project\b|<UnicornScene\b|\bUnicornStudio\s*\.\s*(?:init|addScene)\s*\(|\bmountScene\s*\(/g)) system.moves.push({ file: rel, index: m.index, sample: m[0], scene: true });
  // A CSS media query does not stop a script or a canvas, so only a check in code counts...
  if (/(?<!@media[^{;]{0,80}|\bmedia\s*=\s*["'][^"']{0,80})prefers-reduced-motion|\buseReducedMotion\b/.test(code)) system.asksAboutMotion = true;
  // ...except that CSS can take a scene away for people who asked for stillness.
  if (/\bmotion-reduce:hidden\b/.test(code)) system.hidesScene = true;
  for (const m of code.matchAll(/@media[^{;]*prefers-reduced-motion\s*:\s*reduce[^{;]*\{/g)) {
    if (/\bdisplay\s*:\s*none/.test(callArguments(code, m.index + m[0].length - 1))) system.hidesScene = true;
  }
  if (/scrollTrigger/i.test(code)) for (const m of code.matchAll(/\bmarkers\s*:\s*true\b/g)) {
    add('gsap-markers', 'floor', m.index, m[0], 'ScrollTrigger debug markers are on, so visitors see them. Remove markers before hand-off.');
  }
  // A pin or scroll effect set up once for the width at load breaks when the window is resized past the breakpoint.
  if (/ScrollTrigger/.test(code) && !/gsap\s*\.\s*matchMedia\s*\(|ScrollTrigger\s*\.\s*matchMedia\s*\(/.test(code)) {
    for (const m of code.matchAll(/\bmatchMedia\s*\(\s*['"`][^'"`]*(?:min|max)-width[^'"`]*['"`]\s*\)\s*\.\s*matches\b|\binnerWidth\s*[<>]=?\s*\d+/g)) {
      add('width-read-once', 'craft', m.index, m[0], 'The scroll effect is set up for the window width at load, so it breaks when the window is resized past that width (a pin that stays on a phone, or never starts on a wide screen). Set it up inside gsap.matchMedia() with the width condition, so it undoes and redoes itself.');
    }
  }
  for (const m of code.matchAll(/\b(?:gsap|tl|timeline)\s*\.\s*(?:to|from|fromTo)\s*\(/g)) {
    const vars = callArguments(code, m.index + m[0].length - 1);
    const layout = vars.match(/[{,]\s*(width|height|top|left|right|bottom|margin[a-z]*|padding[a-z]*)\s*:/i);
    if (layout) add('gsap-layout-props', 'craft', m.index, `${m[0]}... ${layout[1]}: ...)`, 'Animating size, position or spacing makes the browser lay out the page again on every frame. Move things with x, y and scale, or use the Flip plugin for a real layout change.');
    if (/\by\s*:/.test(vars) && /\b(?:opacity|autoAlpha)\s*:/.test(vars) && /\bscrollTrigger\s*:/.test(vars)) {
      // Inside a loop, one line of code reveals every section.
      for (let i = 0; i < (inLoop(code, m.index) ? 3 : 1); i++) system.rises.push({ file: rel, index: m.index });
    }
  }
  for (const m of code.matchAll(/\bdata-us-(?:lazyload|production|disablemobile|disablemouse|fixed)\s*=\s*(?:"false"|'false'|\{\s*false\s*\})/g)) {
    add('scene-flag-false', 'craft', m.index, m[0], 'In a Unicorn Studio embed any value turns the option on, including "false". Leave the attribute out to turn it off.');
  }
  for (const m of code.matchAll(/hiunicornstudio\/unicornstudio\.js(?:@(?:latest|main|master))?\/dist\//gi)) {
    add('scene-unpinned', 'craft', m.index, m[0], 'The Unicorn Studio script has no fixed version, so the page can change without a deploy. Pin one, for example unicornstudio.js@v2.6.6.');
  }
  // A label, a hidden wrapper just before it, or props passed on from elsewhere all count as an answer.
  const named = /\b(?:ariaLabel|aria-label|data-us-arialabel|aria-hidden)\b|\{\s*\.\.\./;
  const noName = (index, sample) => add('scene-no-name', 'craft', index, sample, 'A screen reader announces this scene as "Unicorn Studio Scene". Describe what it shows with ariaLabel or data-us-arialabel, or hide it with aria-hidden="true" if it is decoration.');
  for (const m of code.matchAll(/<UnicornScene\b[\s\S]{0,1500}?(?:\/>|<\/UnicornScene>)|<[a-z][a-z0-9-]*\b[^>]*\bdata-us-project(?:-src)?\s*=[^>]*>/g)) {
    if (!named.test(m[0]) && !/aria-hidden\s*=\s*\{?\s*["']?true/.test(code.slice(Math.max(0, m.index - 200), m.index))) noName(m.index, m[0]);
  }
  for (const m of code.matchAll(/\bUnicornStudio\s*\.\s*addScene\s*\(\s*(?=\{)/g)) {
    if (!named.test(callArguments(code, m.index + m[0].trimEnd().length - 1)) && !/aria-hidden/.test(code)) noName(m.index, m[0]);
  }

  // Focus outline removed with nothing visible in its place (CSS, or Tailwind's outline-none / outline-hidden).
  const outlineGone = /outline\s*:\s*(?:none|0(?:px)?)(?![\w.])|\boutline-(?:none|hidden)\b/i;
  if (outlineGone.test(text) && !/focus-visible|focus-within|:focus\s*\{[^}]*(?:outline|box-shadow|border)|\bfocus:(?:ring|outline|border|shadow)/i.test(text)) {
    const m = text.match(outlineGone);
    add('focus-removed', 'floor', m.index, m[0], 'The focus outline is removed and no :focus-visible style replaces it. Keyboard users lose their place. Add a visible focus style of at least 3:1 contrast.');
  }

  if (!isMarkup) return;

  // Pinch zoom blocked.
  for (const m of text.matchAll(/<meta[^>]+name=["']viewport["'][^>]*>/gi)) {
    const max = m[0].match(/maximum-scale\s*=\s*([0-9.]+)/i);
    if (/user-scalable\s*=\s*(?:no|0)\b/i.test(m[0]) || (max && parseFloat(max[1]) < 2)) {
      add('zoom-blocked', 'floor', m.index, m[0], 'The viewport blocks zoom. People with low vision rely on it. Remove user-scalable=no, and any maximum-scale below 2. Keep inputs at 16px or more so iOS does not zoom on focus.');
    }
  }
  // Document language.
  for (const m of text.matchAll(/<html\b[^>]*>/gi)) {
    if (!/\blang\s*=/i.test(m[0])) add('missing-lang', 'floor', m.index, m[0], 'The page has no lang attribute, so screen readers may read it in the wrong language. Set lang (and dir for right-to-left text).');
  }
  // Images with no alt attribute, and images with no size (they shift the layout as they load).
  for (const m of text.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt\s*=/i.test(m[0])) add('missing-alt', 'floor', m.index, m[0], 'An image has no alt attribute. Describe what it shows, or use alt="" if it is decoration.');
    if (!/\bwidth\s*=/i.test(m[0]) || !/\bheight\s*=/i.test(m[0])) {
      if (!/\b(?:fill|layout\s*=\s*["']fill)\b/i.test(m[0])) add('img-no-size', 'craft', m.index, m[0], 'An image has no width and height, so the page jumps when it loads (layout shift). Set both, or an aspect-ratio on its box.');
    }
  }
  // Paste blocked in a field. People paste passwords, codes and addresses; blocking it fails WCAG 2.2.
  for (const m of text.matchAll(/onpaste\s*=\s*["'{][^"'}]*(?:return\s+false|preventDefault)|onPaste\s*=\s*\{[^}]*preventDefault/g)) {
    add('paste-blocked', 'floor', m.index, m[0], 'Pasting is blocked in a field. People paste passwords, one-time codes and addresses; let them.');
  }

  const nodes = textNodes(text);
  for (const n of nodes) {
    const t = n.text;
    const letters = t.replace(/[^A-Za-z]/g, '');
    if (letters.length >= 6 && t.split(' ').length >= 2 && t.length <= 70 && letters === letters.toUpperCase() && !/[{}]/.test(t)) {
      system.caps.push({ file: rel, index: n.index, sample: t });
    }
    if (/\S\s·\s\S/.test(t)) system.dots.push({ file: rel, index: n.index, sample: t });
    if (/\b[A-Z]{3,}\s+—\s+\S/.test(t)) add('em-dash-label', 'reflex', n.index, t, 'Labels built as "WORD — fragment" read as generated. Use a heading or plain sentence.');
    if (/^(0[1-9]|1[0-9])\b/.test(t) && t.length <= 24) system.numbered.push({ file: rel, index: n.index, sample: t });
    if (/^(?![©®™])\p{Extended_Pictographic}/u.test(t) && t.length <= 40) add('emoji-icons', 'reflex', n.index, t, 'An emoji standing in for an icon renders differently on every platform and reads aloud as its name. Use one drawn icon set, or no icon.');
  }

  // Arrow appended to links and buttons.
  for (const m of text.matchAll(/<(a|button|link)\b[^>]*>([\s\S]{0,400}?)<\/\1>/gi)) {
    const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (/→|-&gt;|&rarr;/.test(label)) add('arrow-cta', 'reflex', m.index, label, 'An arrow appended to every link or button is a default flourish. Let the label say what happens.');
  }

  // One word set apart inside a headline.
  for (const m of text.matchAll(/<(h1|h2)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    // Not an accent: text only a screen reader gets, or a headline wrapped whole, line by line, to animate it.
    const visible = m[2].replace(/<span\b[^>]*\b(?:sr-only|visually-hidden)\b[^>]*>[\s\S]*?<\/span>/gi, '');
    const outsideSpans = visible.replace(/<span\b[^>]*>[\s\S]*?<\/span>/gi, '').replace(/<[^>]+>/g, '').trim();
    if (/<(em|i|mark|strong|b)\b/i.test(visible) || (outsideSpans && /<span\b[^>]*(style=|class=|className=)/i.test(visible))) {
      const plain = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      system.headlineAccents.push({ file: rel, index: m.index, sample: plain });
    }
    system.headings++;
  }
}

function summarize(system, findings) {
  const pick = (list) => list[0];
  const add = (id, tier, list, sample, why) => {
    const first = pick(list);
    findings.push({ id, tier, file: first ? first.file : '', line: first ? lineOf(readFileSync(first.file, 'utf8'), first.index) : 0, sample, why, count: list.length, waived: false });
  };

  const reflexFonts = [...system.families].filter((f) => REFLEX_FONTS.some((r) => r.toLowerCase() === f.toLowerCase()));
  if (reflexFonts.length) findings.push({ id: 'reflex-fonts', tier: 'reflex', file: '', line: 0, sample: reflexFonts.join(', '), why: 'These faces turn up on generated pages whatever the subject. Choose type from the subject\'s world, or record why this face fits.', waived: false });
  const nonMono = [...system.families].filter((f) => !/mono/i.test(f));
  if (nonMono.length > 2) findings.push({ id: 'too-many-families', tier: 'craft', file: '', line: 0, sample: nonMono.join(', '), why: 'More than two text families. Use one, or two that differ clearly in structure.', waived: false });
  if (system.monoUses.length) add('mono-labels', 'reflex', system.monoUses, `${system.monoUses.length} monospace uses`, 'A monospace face for small labels is template chrome unless the product is about code or data.');
  if (system.caps.length >= 3) add('caps-labels', 'reflex', system.caps, `${system.caps.length} all-caps labels`, 'Tracked all-caps labels above content are the commonest generated tell. Use sentence case; add a label only when it carries information.');
  if (system.dots.length) add('middle-dot-meta', 'reflex', system.dots, system.dots.map((d) => d.sample).slice(0, 3).join(' | '), 'Meta strings joined with middle dots ("A · B · C") are template chrome. Write a plain sentence or use structure.');
  if (system.headlineAccents.length) add('headline-accent', 'reflex', system.headlineAccents, system.headlineAccents.map((h) => h.sample).slice(0, 3).join(' | '), 'One word set apart in italic, bold or color inside a headline is a default. Let the whole line carry the emphasis.');
  if (system.numbered.length >= 3) add('numbered-markers', 'reflex', system.numbered, `${system.numbered.length} markers like "01"`, 'Numbered markers belong only to real sequences (steps, timelines). Check the content is one.');
  for (const [id, list] of Object.entries(system.colors)) {
    const unique = [...new Set(list.map((c) => c.hex.toLowerCase()))];
    if (unique.length) add(id, 'reflex', list, unique.slice(0, 4).join(', '), {
      'cream-paper': 'Warm cream paper is the most common generated background. Pick a ground from the subject, or plain white.',
      'tinted-black': 'Near-black standing in for black reads as a default. Use true black, or a dark that comes from the palette\'s hue on purpose.',
      'terracotta-accent': 'Terracotta or warm clay accent is a known generated default.',
      'acid-accent': 'A single acid-green or vermilion accent on dark is a known generated default.'
    }[id]);
  }
  const unasked = system.asksAboutMotion ? [] : system.moves.filter((m) => !(m.scene && system.hidesScene));
  if (unasked.length) add('no-reduced-motion', 'floor', unasked, unasked[0].sample, 'This page animates with GSAP or a Unicorn Studio scene and never asks about prefers-reduced-motion, so people who get dizzy or sick from movement cannot stop it. Wrap GSAP in gsap.matchMedia(), and pause the scene. If another file does this, scan it in the same run.');
  if (system.rises.length >= 3) add('reveal-everything', 'reflex', system.rises, 'fade and rise on scroll, repeated', 'The same fade-and-rise on every section is the commonest generated motion. Keep one reveal that shows how something works, and let the rest just be there.');
  if (system.softShadows.length >= 3) add('soft-shadow-everywhere', 'reflex', system.softShadows, `${system.softShadows.length} identical soft shadows`, 'The same faint grey shadow under every card flattens hierarchy. Use elevation only for things that float.');
  if (system.sizes.size > 9) findings.push({ id: 'type-scale', tier: 'craft', file: '', line: 0, sample: [...system.sizes].sort((a, b) => a - b).join(', ') + ' px', why: `${system.sizes.size} distinct font sizes. A page usually needs 6 to 8 on one scale.`, waived: false });
  if (system.radii.size > 4) findings.push({ id: 'radius-values', tier: 'craft', file: '', line: 0, sample: [...system.radii].slice(0, 8).join(' | '), why: `${system.radii.size} distinct border-radius values. Use two or three, tied to element size.`, waived: false });
  if (system.offScale.length >= 3) add('off-scale-spacing', 'craft', system.offScale, system.offScale.slice(0, 6).map((o) => o.value).join(', '), 'Spacing values off the 4px scale. Snap spacing to one scale so rhythm stays consistent.');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.paths.length) {
    console.log('Usage: node slop-scan.mjs <file-or-folder> [...] [--json] [--strict]');
    process.exit(opts.help ? 0 : 1);
  }
  const files = [];
  for (const p of opts.paths) collect(p, files);
  if (!files.length) { console.error('slop-scan: no readable HTML, CSS or component files found.'); process.exit(1); }

  const findings = [];
  const system = { families: new Set(), monoUses: [], sizes: new Set(), radii: new Set(), offScale: [], softShadows: [], caps: [], dots: [], headlineAccents: [], numbered: [], headings: 0, moves: [], rises: [], asksAboutMotion: false, hidesScene: false,
    colors: { 'cream-paper': [], 'tinted-black': [], 'terracotta-accent': [], 'acid-accent': [] } };
  for (const f of files) scanFile(f, findings, system);
  // File-level waivers also apply to page-level findings.
  const allReasons = new Set();
  for (const f of files) for (const m of readFileSync(f, 'utf8').matchAll(/design-reason:\s*([a-z0-9-]+)\s*:/gi)) allReasons.add(m[1].toLowerCase());
  const before = findings.length;
  summarize(system, findings);
  for (let i = before; i < findings.length; i++) if (findings[i].tier !== 'floor' && allReasons.has(findings[i].id)) findings[i].waived = true;

  const order = { floor: 0, reflex: 1, craft: 2 };
  findings.sort((a, b) => order[a.tier] - order[b.tier] || a.id.localeCompare(b.id));
  const open = findings.filter((f) => !f.waived);
  const counts = { floor: 0, reflex: 0, craft: 0, waived: findings.length - open.length };
  for (const f of open) counts[f.tier]++;

  if (opts.json) {
    console.log(JSON.stringify({ files: files.length, families: [...system.families], counts, findings }, null, 2));
  } else {
    console.log(`slop-scan: ${files.length} file(s). Families: ${[...system.families].join(', ') || 'none found'}`);
    console.log(`floor ${counts.floor} · reflex ${counts.reflex} · craft ${counts.craft} · waived ${counts.waived}\n`);
    for (const f of findings) {
      const where = f.file ? `${relative(process.cwd(), f.file) || f.file}:${f.line}` : 'page';
      console.log(`[${f.tier}${f.waived ? ', waived' : ''}] ${f.id}${f.count ? ` x${f.count}` : ''} at ${where}`);
      console.log(`  ${f.sample}`);
      console.log(`  ${f.why}\n`);
    }
    if (!findings.length) console.log('No findings. This does not mean the design is good; review the rendered page.');
  }
  if (opts.strict && (counts.floor || counts.reflex)) process.exit(2);
}

main();
