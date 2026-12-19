// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '..', 'skills', 'frontend-design', 'scripts', 'slop-scan.mjs');
const scan = (file) => JSON.parse(execFileSync('node', [script, join(here, 'fixtures', file), '--json']).toString());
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

test('strict mode fails on open reflex findings', () => {
  assert.throws(() => execFileSync('node', [script, join(here, 'fixtures', 'reflex.html'), '--strict'], { stdio: 'ignore' }), (e) => e.status === 2);
});
