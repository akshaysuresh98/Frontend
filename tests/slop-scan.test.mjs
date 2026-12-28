// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '..', 'skills', 'frontend-taste', 'scripts', 'slop-scan.mjs');
const scanPaths = (...paths) => JSON.parse(execFileSync('node', [script, ...paths, '--json']).toString());
const scan = (...files) => scanPaths(...files.map((f) => join(here, 'fixtures', f)));
const ids = (r) => r.findings.filter((f) => !f.waived).map((f) => f.id);

test('flags the common generated defaults', () => {
  const found = ids(scan('reflex.html'));
  for (const id of ['caps-labels', 'cream-paper', 'tinted-black', 'terracotta-accent', 'headline-accent', 'middle-dot-meta',
    'arrow-cta', 'numbered-markers', 'reflex-fonts', 'mono-labels', 'small-text', 'off-scale-spacing']) {
    assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  }
});

test('stays quiet on a plain page and honours a written reason', () => {
  const report = scan('clean.html');
  assert.deepEqual(ids(report), []);
  assert.equal(report.counts.waived, 1);
});

test('flags accessibility floor problems and newer flourishes', () => {
  const found = ids(scan('a11y.html'));
  for (const id of ['zoom-blocked', 'missing-lang', 'missing-alt', 'focus-removed', 'gradient-text', 'side-stripe', 'emoji-icons']) {
    assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  }
  const emoji = scan('a11y.html').findings.filter((f) => f.id === 'emoji-icons');
  assert.equal(emoji.length, 1, 'a copyright line is not an emoji icon');
});

test('flags engineering slips: viewport-only type, transition all, missing image size, blocked paste, fonts in custom properties', () => {
  const report = scan('engineering.html');
  const found = ids(report);
  for (const id of ['vw-only-type', 'transition-all', 'img-no-size', 'paste-blocked', 'small-text', 'reflex-fonts']) {
    assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  }
  assert.ok(report.families.includes('Fraunces'), 'a face set in --font-display counts as in use');
});

test('reads Tailwind and next/font components', () => {
  const report = scan('component.tsx');
  const found = ids(report);
  for (const id of ['focus-removed', 'transition-all', 'reflex-fonts', 'mono-labels']) {
    assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  }
  assert.ok(report.families.includes('JetBrains Mono'));
});

test('no false alarms on fragment links, fluid type with rem, zoom up to 5x and a replaced focus style', () => {
  assert.deepEqual(ids(scan('quiet.html')), []);
});

test('flags animation and live graphics that break the page for someone', () => {
  const report = scan('motion-bad.html');
  const found = ids(report);
  // The page's CSS has a reduced-motion rule. That does not stop a script or a canvas, so it must not count.
  for (const id of ['no-reduced-motion', 'gsap-markers', 'gsap-layout-props', 'scene-flag-false', 'scene-unpinned', 'scene-no-name', 'reveal-everything']) {
    assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  }
  assert.deepEqual(report.findings.filter((f) => f.tier === 'floor').map((f) => f.id).sort(), ['gsap-markers', 'no-reduced-motion']);
});

test('stays quiet on animation done right, and a check in one file covers another in the same run', () => {
  assert.deepEqual(ids(scan('motion-good.html')), []);
  const dir = mkdtempSync(join(tmpdir(), 'scan-'));
  writeFileSync(join(dir, 'intro.js'), "gsap.to('.a', { x: 40 });\n");
  assert.deepEqual(ids(scanPaths(dir)), ['no-reduced-motion']);
  writeFileSync(join(dir, 'motion.js'), "export const calm = matchMedia('(prefers-reduced-motion: reduce)');\n");
  assert.deepEqual(ids(scanPaths(dir)), []);
});

test('judges motion by what the code does, not by words nearby', () => {
  const found = (name, source) => {
    const file = join(mkdtempSync(join(tmpdir(), 'scan-')), name);
    writeFileSync(file, source);
    return ids(scanPaths(file));
  };
  const asks = "const calm = matchMedia('(prefers-reduced-motion: reduce)');\n";
  assert.deepEqual(found('a.js', "// TODO: prefers-reduced-motion\ngsap.to('.a', { x: 40 });\n"), ['no-reduced-motion'], 'a comment is not a check');
  assert.deepEqual(found('b.html', '<html lang="en"><style>@media (prefers-reduced-motion: reduce) { .s { display: none; } }</style><div class="s" aria-hidden="true" data-us-project="X"></div></html>'), [], 'CSS may take a scene away');
  assert.deepEqual(found('c.html', '<html lang="en"><style>@media (prefers-reduced-motion: reduce) { .s { display: none; } }</style><script>gsap.to(".a", { x: 40 });</script></html>'), ['no-reduced-motion'], 'but it does not stop GSAP');
  const reveal = "gsap.from('.step', { y: 24, opacity: 0, scrollTrigger: { trigger: '.steps' } });";
  assert.deepEqual(found('d.jsx', `${asks}const L = () => <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>;\nuseGSAP(() => { ${reveal} });\n`), [], 'a list elsewhere in the file is not a loop around the reveal');
  assert.deepEqual(found('e.js', `${asks}for (const s of sections) { ${reveal} }\n`), ['reveal-everything']);
  assert.deepEqual(found('f.jsx', `${asks}const A = () => <div aria-hidden="true"><UnicornScene projectId="X" /></div>;\nconst B = (p) => <UnicornScene {...p} />;\n`), [], 'hidden by its wrapper, or labelled by its props');
  assert.deepEqual(found('g.jsx', `${asks}const C = () => <UnicornScene projectId="X" onLoad={() => go()} />;\nUnicornStudio.addScene({ elementId: 'g', projectId: 'X' });\n`), ['scene-no-name', 'scene-no-name']);
  assert.deepEqual(found('h.jsx', `${asks}const D = () => <div data-us-project="X" data-us-arialabel="Waves" data-us-production={false} />;\n`), ['scene-flag-false']);
});

test('the code samples in motion-and-graphics.md pass the scanner', () => {
  const doc = readFileSync(join(here, '..', 'skills', 'frontend-taste', 'references', 'motion-and-graphics.md'), 'utf8');
  const dir = mkdtempSync(join(tmpdir(), 'samples-'));
  const samples = [...doc.matchAll(/```(html|jsx|js)\r?\n([\s\S]*?)```/g)];
  assert.ok(samples.length >= 6, `found ${samples.length} samples`);
  samples.forEach((m, i) => writeFileSync(join(dir, `sample-${i}.${m[1]}`), m[2]));
  assert.deepEqual(ids(scanPaths(dir)), []);
});

test('reads Tailwind sizes and gradients and an arrow in a nested span; hidden text in a headline is not an accent', () => {
  const found = ids(scan('tailwind.tsx'));
  for (const id of ['small-text', 'purple-blue-gradient', 'arrow-cta']) assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  assert.ok(!found.includes('headline-accent'), 'sr-only text is not a visual accent');
});

test('strict mode fails on open reflex findings', () => {
  assert.throws(() => execFileSync('node', [script, join(here, 'fixtures', 'reflex.html'), '--strict'], { stdio: 'ignore' }), (e) => e.status === 2);
});

// Modern stacks: Tailwind v4 @theme scales, arbitrary values, class helpers and template literals.
test('reads Tailwind v4 @theme sizes and arbitrary values', () => {
  const r = scan('tailwind-v4.css');
  const vw = r.findings.filter((f) => f.id === 'vw-only-type');
  assert.equal(vw.length, 1, 'only --text-hero is viewport-only; the clamp() with rem is fine');
  assert.match(vw[0].sample, /--text-hero/);
  assert.ok(r.findings.some((f) => f.id === 'reflex-fonts' && /Space Grotesk/.test(f.sample)), 'a font set in @theme still counts');
});

test('reads class lists built with cn(), clsx() and template literals', () => {
  const found = ids(scan('class-helpers.tsx'));
  for (const id of ['caps-labels', 'purple-blue-gradient', 'small-text', 'vw-only-type']) assert.ok(found.includes(id), `expected ${id}, got ${found.join(', ')}`);
  const caps = scan('class-helpers.tsx').findings.find((f) => f.id === 'caps-labels');
  assert.match(caps.sample, /^3 all-caps labels/, 'uppercase in clsx(), a template literal and a responsive md: prefix all count');
});

test('a written reason waives a reflex found inside class helpers, never a floor finding', () => {
  const r = scan('class-helpers-reason.tsx');
  assert.ok(r.findings.find((f) => f.id === 'caps-labels').waived);
  assert.ok(r.findings.filter((f) => f.tier === 'floor').every((f) => !f.waived));
});

test('a written reason waives a craft finding that comes from the subject, such as a device frame', () => {
  const r = scan('device-radii.html');
  const radii = r.findings.find((f) => f.id === 'radius-values');
  assert.ok(radii, 'the radius count is still reported');
  assert.ok(radii.waived, 'and the written reason waives it');
});

test('flags a scroll effect set up for the width at load, and not one set up with gsap.matchMedia', () => {
  assert.ok(ids(scan('width-once.html')).includes('width-read-once'));
  const dir = mkdtempSync(join(tmpdir(), 'scan-'));
  const fixed = readFileSync(join(here, 'fixtures', 'width-once.html'), 'utf8')
    .replace(/const wide[\s\S]*?\n(?=<\/script>)/, "gsap.matchMedia().add('(min-width: 961px)', () => { ScrollTrigger.create({ trigger: '#s', pin: true, end: '+=800' }); });\n");
  writeFileSync(join(dir, 'fixed.html'), fixed);
  assert.ok(!ids(scanPaths(join(dir, 'fixed.html'))).includes('width-read-once'));
});
