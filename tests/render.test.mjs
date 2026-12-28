// Run with: node --test tests/*.test.mjs
// Without a browser the script must stop with exit code 3 and a clear message. With one, it must write
// screenshots and a report that holds the measurements the skill reads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '..', 'skills', 'frontend-taste', 'scripts', 'render.mjs');

// True when no browser could start, which must be a clean stop. On GitHub a browser has to be there
// (REQUIRE_BROWSER), so a machine without one fails instead of passing without having looked at anything.
function stoppedWithoutBrowser(r) {
  if (r.status !== 3) return false;
  assert.match(r.stderr, /^render: /m);
  assert.ok(!process.env.REQUIRE_BROWSER, `a browser is required here, but: ${r.stderr}`);
  return true;
}

test('prints usage for --help', () => {
  const r = spawnSync('node', [script, '--help'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage: node render\.mjs/);
});

test('renders, or stops with code 3 and says why', { timeout: 180000 }, () => {
  const out = mkdtempSync(join(tmpdir(), 'render-'));
  const r = spawnSync('node', [script, join(here, 'fixtures', 'clean.html'), '--out', out, '--widths', '390'], { encoding: 'utf8' });
  if (stoppedWithoutBrowser(r)) return;
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(out, '390-fold.png')) && existsSync(join(out, '390-full.png')));
  const width = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).widths['390'];
  for (const key of ['lowContrastCount', 'textOverImageOrGradient', 'fontsNotLoaded', 'smallTargets', 'consoleErrors']) assert.ok(key in width, key);
  assert.equal(width.movesWithReducedMotion, false, 'a still page is not reported as moving');
  assert.equal(width.textStillHiddenCount, 0);
});

test('scrolls the page first, then reports text that never appeared and movement under reduced motion', { timeout: 180000 }, () => {
  const out = mkdtempSync(join(tmpdir(), 'render-'));
  const r = spawnSync('node', [script, join(here, 'fixtures', 'moving.html'), '--out', out, '--widths', '390'], { encoding: 'utf8' });
  if (stoppedWithoutBrowser(r)) return;
  assert.equal(r.status, 0, r.stderr);
  const width = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).widths['390'];
  assert.deepEqual(width.textStillHidden, ['This line never appears'], 'the line revealed on scroll is visible by then');
  assert.equal(width.movesWithReducedMotion, true);
  assert.match(r.stdout, /keeps moving with reduced motion on/);
});

test('--motion saves a screenshot per stop beside the first set, wherever the flag stands', { timeout: 180000 }, () => {
  const out = mkdtempSync(join(tmpdir(), 'render-'));
  const r = spawnSync('node', [script, '--motion', join(here, 'fixtures', 'moving.html'), '--out', out, '--widths', '390'], { encoding: 'utf8' });
  if (stoppedWithoutBrowser(r)) return;
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['390-motion-fold.png', '390-motion-1.png', '390-motion-2.png', '390-motion-full.png', 'report-motion.json']) assert.ok(existsSync(join(out, f)), f);
  const report = JSON.parse(readFileSync(join(out, 'report-motion.json'), 'utf8'));
  assert.equal(report.reducedMotion, false);
  assert.ok(!('movesWithReducedMotion' in report.widths['390']), 'movement is expected here, so it is not reported');
});

test('--steps clicks, scrolls, resizes and saves a named picture per state, and reports a click that a person could not make', { timeout: 180000 }, () => {
  const out = mkdtempSync(join(tmpdir(), 'render-'));
  const r = spawnSync('node', [script, join(here, 'fixtures', 'steps.html'), '--steps', join(here, 'fixtures', 'steps.json'), '--out', out, '--widths', '390'], { encoding: 'utf8' });
  if (stoppedWithoutBrowser(r)) return;
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['390-step-01-panel-open.png', '390-step-02-the-end.png', '390-step-03-narrow.png']) assert.ok(existsSync(join(out, f)), f);
  const steps = JSON.parse(readFileSync(join(out, 'report.json'), 'utf8')).widths['390'].steps;
  assert.equal(steps.length, 10);
  assert.equal(steps[8].ok, true, 'the page still fits after the window narrows');
  assert.equal(steps[0].ok, true, 'the open button is clicked');
  assert.equal(steps[2].ok, false); assert.match(steps[2].note, /covers it/);
  assert.equal(steps[3].ok, false); assert.match(steps[3].note, /nothing on the page matches/);
  assert.match(r.stdout, /2 of 10 steps failed/);
});

test('--steps with a file that is not a list of steps stops with a clear message', () => {
  const dir = mkdtempSync(join(tmpdir(), 'steps-'));
  const bad = join(dir, 'bad.json');
  writeFileSync(bad, JSON.stringify([{ tap: '#x' }]));
  const r = spawnSync('node', [script, join(here, 'fixtures', 'clean.html'), '--steps', bad, '--out', dir], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--steps must be a JSON list of steps/);
});
