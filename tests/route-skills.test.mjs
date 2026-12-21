// Run with: node --test tests/*.test.mjs
// The Map my design router: answers in, skills, install steps and a drafted prompt out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const scripts = join(here, '..', 'skills', 'frontend-design', 'scripts');
const router = join(scripts, 'route-skills.mjs');
const run = (brief, ...extra) => JSON.parse(execFileSync('node', [router, join(here, 'fixtures', 'briefs', brief), '--json', ...extra]).toString());
const ids = (r) => r.installs.map((i) => i.id);

test('a scroll-story SaaS site in Next.js gets GSAP with ScrollTrigger and the React adapter', () => {
  const r = run('scroll-story-next.json');
  assert.equal(r.installs[0].id, 'gsap-skills');
  for (const s of ['gsap-core', 'gsap-scrolltrigger', 'gsap-react']) assert.ok(r.installs[0].skills.includes(s), s);
  assert.ok(r.installs[0].steps.includes('npx skills add greensock/gsap-skills --skill gsap-scrolltrigger -a claude-code'));
  assert.equal(r.houseStyle, true);
  assert.match(r.prompt, /saas-tech-style\.md/);
});

test('a poster gets canvas-design, with claude.ai upload steps instead of commands', () => {
  const r = run('poster.json');
  assert.deepEqual(ids(r), ['canvas-design']);
  assert.match(r.installs[0].steps.join(' '), /upload each ZIP/);
  assert.ok(!r.installs[0].steps.some((s) => s.startsWith('npx ')));
});

test('a portfolio with 3D, a diagram and social graphics picks three repos at most, 3D first', () => {
  const r = run('portfolio-3d.json');
  assert.ok(r.installs.length <= 3);
  assert.equal(r.installs[0].id, 'threejs-skills');
  assert.ok(r.installs[0].skills.includes('threejs-react-three-fiber'));
  assert.ok(ids(r).includes('diagram-design') && ids(r).includes('canvas-design'));
});

test('a plain landing page needs no installs, and reads GOV.UK for its form', () => {
  const r = run('plain-landing.json');
  assert.deepEqual(ids(r), []);
  assert.ok(r.readOnly.some((e) => e.repo === 'alphagov/govuk-frontend'));
  assert.match(r.prompt, /covered by the frontend-design skill alone/);
});

test('a redesign gets the redesign reviewers; read-only and unlicensed repos are never installed', () => {
  const r = run('redesign-app.json');
  assert.ok(ids(r).includes('unslop') && ids(r).includes('impeccable'));
  const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
  const readOnlyRepos = new Set(catalog.entries.filter((e) => !e.installable).map((e) => e.id));
  for (const f of ['scroll-story-next', 'poster', 'portfolio-3d', 'plain-landing', 'redesign-app']) {
    for (const i of run(`${f}.json`).installs) assert.ok(!readOnlyRepos.has(i.id), `${i.id} is read-only`);
  }
  assert.ok(r.readOnly.some((e) => e.repo === 'radix-ui/primitives'));
});

test('--global adds -g, and the prompt is written to a file with the answers in it', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'route-')), 'design-prompt.md');
  const r = run('scroll-story-next.json', '--global', '--prompt-out', out);
  assert.ok(r.installs[0].steps.every((s) => s.endsWith(' -g')));
  assert.ok(existsSync(out));
  const prompt = readFileSync(out, 'utf8');
  for (const want of ['Book a demo', 'RevOps leads', 'gsap-skills', 'Never invent']) assert.ok(prompt.includes(want), want);
});

test('every repository in the catalog is listed in references/skill-library.md, and back', () => {
  const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
  const library = readFileSync(join(scripts, '..', 'references', 'skill-library.md'), 'utf8');
  const inLibrary = new Set([...library.matchAll(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_-]+)/g)].map((m) => m[1].toLowerCase()));
  const inCatalog = new Set(catalog.entries.map((e) => e.repo.toLowerCase()));
  for (const repo of inCatalog) assert.ok(inLibrary.has(repo), `${repo} missing from skill-library.md`);
  for (const repo of inLibrary) assert.ok(inCatalog.has(repo), `${repo} missing from skill-catalog.json`);
});

// The hard gate: no skills, installs or prompt until the person has answered every required question.
const runRaw = (brief, ...extra) => spawnSync('node', [router, join(here, 'fixtures', 'briefs', brief), ...extra], { encoding: 'utf8' });

test('the gate stops with exit code 4 and the questions still to ask when rounds are missing', () => {
  const r = runRaw('round-one-only.json');
  assert.equal(r.status, 4);
  assert.match(r.stdout, /STOP\. 9 required question/);
  assert.match(r.stdout, /Round 2, mood:/);
  assert.match(r.stdout, /Round 3, threeD:/);
  assert.doesNotMatch(r.stdout, /Skills to install|# Design prompt/);
});

test('the gate rejects answers the agent filled in itself (no sources from the person)', () => {
  const r = runRaw('agent-filled.json', '--json');
  assert.equal(r.status, 4);
  const out = JSON.parse(r.stdout);
  assert.equal(out.complete, false);
  assert.equal(out.unanswered.length, 14);
});

test('--check passes a complete brief, and "pick-for-me" counts as an answer', () => {
  const r = runRaw('plain-landing.json', '--check');
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /All required questions are answered/);
});

test('the required questions in the router match the checklist in design-interview.md', async () => {
  const { REQUIRED_QUESTIONS } = await import(router);
  const doc = readFileSync(join(scripts, '..', 'references', 'design-interview.md'), 'utf8');
  const listed = [...doc.matchAll(/^- \[ \] `([a-zA-Z]+)`/gm)].map((m) => m[1]);
  assert.deepEqual(listed, REQUIRED_QUESTIONS.map((q) => q.field));
});
