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
const picks = (r) => r.installs.filter((i) => !i.core);
const ids = (r) => picks(r).map((i) => i.id);
const CORE = ['astryx', 'hallmark', '21st-dev', 'hairline', 'unslop', 'kitchen-ui-components'];

test('a scroll-story SaaS site in Next.js gets GSAP with ScrollTrigger and the React adapter', () => {
  const r = run('scroll-story-next.json');
  assert.equal(picks(r)[0].id, 'gsap-skills');
  for (const s of ['gsap-core', 'gsap-scrolltrigger', 'gsap-react']) assert.ok(picks(r)[0].skills.includes(s), s);
  assert.ok(picks(r)[0].steps.includes('npx skills add greensock/gsap-skills --skill gsap-scrolltrigger -a claude-code'));
  assert.equal(r.houseStyle, true);
  assert.match(r.prompt, /saas-tech-style\.md/);
});

test('a poster gets canvas-design, with claude.ai upload steps instead of commands', () => {
  const r = run('poster.json');
  assert.deepEqual(ids(r), ['canvas-design']);
  for (const i of r.installs.filter((x) => !x.kind)) {
    assert.match(i.steps.join(' '), /upload each ZIP/, i.id);
    assert.ok(!i.steps.some((s) => s.startsWith('npx ') || s.startsWith('claude ')), i.id);
  }
});

test('a portfolio with 3D, a diagram and social graphics picks three repos at most, 3D first', () => {
  const r = run('portfolio-3d.json');
  assert.ok(picks(r).length <= 3);
  assert.equal(picks(r)[0].id, 'threejs-skills');
  assert.ok(picks(r)[0].skills.includes('threejs-react-three-fiber'));
  assert.ok(ids(r).includes('diagram-design') && ids(r).includes('canvas-design'));
});

test('a plain landing page needs no installs, and reads GOV.UK for its form', () => {
  const r = run('plain-landing.json');
  assert.deepEqual(ids(r), []);
  assert.ok(r.readOnly.some((e) => e.repo === 'alphagov/govuk-frontend'));
  assert.match(r.prompt, /None beyond the core set/);
});

test('a redesign gets the redesign reviewers; read-only and unlicensed repos are never installed', () => {
  const r = run('redesign-app.json');
  assert.ok(ids(r).includes('impeccable'));
  assert.ok(r.installs.some((i) => i.id === 'unslop' && i.core));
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
  assert.ok(picks(r)[0].steps.every((s) => s.endsWith(' -g')));
  assert.ok(existsSync(out));
  const prompt = readFileSync(out, 'utf8');
  for (const want of ['Book a demo', 'RevOps leads', 'gsap-skills', 'Never invent']) assert.ok(prompt.includes(want), want);
});

test('every repository in the catalog is listed in references/skill-library.md, and back', () => {
  const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
  const library = readFileSync(join(scripts, '..', 'references', 'skill-library.md'), 'utf8');
  const inLibrary = new Set([...library.matchAll(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_-]+)/g)].map((m) => m[1].toLowerCase()));
  const inCatalog = new Set(catalog.entries.filter((e) => e.repo).map((e) => e.repo.toLowerCase()));
  for (const e of catalog.entries.filter((x) => !x.repo)) assert.ok(library.includes(e.url), `${e.url} missing from skill-library.md`);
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

// The owner's always-installed core set.
test('the core set is listed for every brief and host, before the picks, and does not use up the three picks', () => {
  const briefs = ['scroll-story-next', 'poster', 'portfolio-3d', 'plain-landing', 'redesign-app'];
  for (const f of briefs) for (const host of ['claude-code', 'claude-ai', 'codex']) {
    const r = run(`${f}.json`, '--host', host);
    const core = r.installs.filter((i) => i.core).map((i) => i.id);
    assert.deepEqual(core.sort(), [...CORE].sort(), `${f} on ${host}`);
    assert.ok(r.installs.slice(0, CORE.length).every((i) => i.core), `${f}: core comes first`);
    assert.ok(picks(r).length <= 3, `${f}: at most three picks on top`);
    for (const i of r.installs) assert.ok(i.steps.length > 0, `${f}: ${i.id} has install steps`);
  }
});

test('core installs carry when to apply them, what they need, and the right Claude Code route', () => {
  const r = run('plain-landing.json', '--host', 'claude-code');
  const by = Object.fromEntries(r.installs.map((i) => [i.id, i]));
  assert.deepEqual(by.astryx.steps, ['claude plugin marketplace add meta/astryx', 'claude plugin install astryx@astryx --scope project']);
  assert.match(by.astryx.apply, /React project/);
  assert.match(by.astryx.requires, /astryx CLI/);
  assert.equal(by['21st-dev'].needsAccount, true);
  assert.ok(by.hairline.steps.includes('npx skills add lucasmarkes/hairline --skill hairline-create -a claude-code'));
  assert.ok(by.hallmark.steps.includes('npx skills add nutlope/hallmark --skill hallmark -a claude-code'));
  assert.match(r.prompt, /Core set \(always installed/);
});

test('the 10 unpublished Kitchen UI studies stay a core reference: listed and studied, never installed', () => {
  for (const f of ['scroll-story-next', 'poster', 'portfolio-3d', 'plain-landing', 'redesign-app']) {
    const r = run(`${f}.json`);
    assert.deepEqual(r.coreReferences.map((x) => x.url), ['https://www.dqnamo.com/lab'], f);
    assert.ok(!r.installs.some((i) => i.id === 'kitchen-ui'), f);
    assert.match(r.prompt, /dqnamo\.com\/lab: always studied, never installed or copied/);
    assert.deepEqual(r.unresolved, []);
  }
  const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
  assert.deepEqual(catalog.coreSet, CORE);
  assert.deepEqual(catalog.entries.filter((e) => e.core).map((e) => e.id).sort(), [...CORE].sort());
  assert.ok(catalog.entries.filter((e) => e.core).every((e) => e.installable && e.license !== 'unknown'));
});

// The install step also offers every other installable skill, with what it does, to add on request.
test('other installable skills are listed with a description; read-only repos never appear among them', () => {
  const r = run('plain-landing.json');
  const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
  const installable = catalog.entries.filter((e) => e.installable).map((e) => e.id).sort();
  const listed = [...r.installs.map((i) => i.id), ...r.others.map((o) => o.id)].sort();
  assert.deepEqual(listed, installable, 'every installable skill is either installed or offered');
  for (const o of r.others) {
    assert.ok(o.for && o.for.length > 10, `${o.id} has a description`);
    assert.ok(o.steps.length > 0, `${o.id} has install steps ready`);
  }
  const readOnly = new Set(catalog.entries.filter((e) => !e.installable).map((e) => e.id));
  assert.ok(!r.others.some((o) => readOnly.has(o.id)));
});

test('a skill the person adds gets its install steps; a read-only or unknown id is refused', () => {
  const r = run('plain-landing.json', '--host', 'claude-code', '--add', 'canvas-design,carbon,nope');
  const added = r.installs.find((i) => i.id === 'canvas-design');
  assert.ok(added && added.chosen);
  assert.deepEqual(added.steps, ['npx skills add anthropics/skills --skill canvas-design -a claude-code']);
  assert.deepEqual(r.unknownAdds, ['carbon', 'nope']);
  assert.ok(!r.others.some((o) => o.id === 'canvas-design'));
  assert.match(r.prompt, /Skills the person chose to add/);
});

test('the 7 Kitchen UI components install for every brief with the shadcn CLI and the person\'s own API key', () => {
  const slugs = ['scramble-text', 'dynamic-button', 'scroll-fade-list', 'model-selector', 'signature', 'iridescent-foil', 'logo-trace-loader'];
  for (const host of ['claude-code', 'claude-ai', 'codex']) {
    const k = run('poster.json', '--host', host).installs.find((i) => i.id === 'kitchen-ui-components');
    assert.ok(k && k.core && k.needsAccount, host);
    const cmds = k.steps.filter((s) => s.startsWith('npx '));
    assert.deepEqual(cmds, slugs.map((c) => `npx shadcn@latest add "https://21st.dev/r/dqnamo/${c}?api_key=$API_KEY_21ST"`), host);
    assert.ok(k.steps.every((s) => !/api_key=(?!\$API_KEY_21ST)/.test(s)), 'never a literal key');
    assert.match(k.license, /not confirmed by the author/);
    assert.match(k.requires, /never pasted into chat/);
  }
});
