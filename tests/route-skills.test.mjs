// Run with: node --test tests/*.test.mjs
// The Map my design router: answers in, skills, install steps and a drafted prompt out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const scripts = join(here, '..', 'skills', 'frontend-taste', 'scripts');
const router = join(scripts, 'route-skills.mjs');
const run = (brief, ...extra) => JSON.parse(execFileSync('node', [router, join(here, 'fixtures', 'briefs', brief), '--json', ...extra]).toString());
const picks = (r) => r.installs.filter((i) => !i.core);
const ids = (r) => picks(r).map((i) => i.id);
const CORE = ['frontend-design-anthropic', 'astryx', 'hallmark', '21st-dev', 'hairline', 'unslop', 'gsap-skills', 'break-ui'];
const BRIEFS = ['scroll-story-next', 'poster', 'portfolio-3d', 'plain-landing', 'redesign-app'];
const catalog = JSON.parse(readFileSync(join(scripts, 'skill-catalog.json'), 'utf8'));
// A complete brief with some answers changed, run through the router.
const variant = (changes, sources = {}, ...extra) => {
  const file = join(mkdtempSync(join(tmpdir(), 'brief-')), 'design-brief.json');
  const base = JSON.parse(readFileSync(join(here, 'fixtures', 'briefs', 'plain-landing.json'), 'utf8'));
  writeFileSync(file, JSON.stringify({ ...base, ...changes, sources: { ...base.sources, ...sources } }));
  const r = spawnSync('node', [router, file, '--json', ...extra], { encoding: 'utf8' });
  return { status: r.status, stderr: r.stderr, out: r.stdout ? JSON.parse(r.stdout) : null };
};

test('a scroll-story SaaS site in Next.js gets GSAP with ScrollTrigger and the React adapter, to learn first', () => {
  const r = run('scroll-story-next.json');
  const gsap = r.installs.find((i) => i.id === 'gsap-skills');
  for (const s of ['gsap-core', 'gsap-scrolltrigger', 'gsap-react']) assert.ok(gsap.skills.includes(s), s);
  assert.ok(!gsap.skills.includes('gsap-frameworks'), 'the Vue and Svelte adapter is no use in Next.js');
  assert.ok(gsap.steps.includes('npx skills add greensock/gsap-skills --skill gsap-scrolltrigger -a claude-code'));
  assert.match(r.prompt, /gsap-skills[^\n]*This brief needs it: the page tells its story through scroll\. Learn it first/i);
  assert.equal(r.houseStyle, true);
  assert.match(r.prompt, /saas-tech-style\.md/);
});

test('a poster gets canvas-design, with claude.ai upload steps instead of commands', () => {
  const r = run('poster.json');
  assert.deepEqual(ids(r), ['canvas-design']);
  for (const i of r.installs) {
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
  const readOnlyRepos = new Set(catalog.entries.filter((e) => !e.installable).map((e) => e.id));
  for (const f of BRIEFS) {
    for (const i of run(`${f}.json`).installs) assert.ok(!readOnlyRepos.has(i.id), `${i.id} is read-only`);
  }
  assert.ok(r.readOnly.some((e) => e.repo === 'radix-ui/primitives'));
});

test('--global adds -g, and the prompt is written to a file with the answers in it', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'route-')), 'design-prompt.md');
  const r = run('scroll-story-next.json', '--global', '--prompt-out', out);
  assert.ok(r.installs.find((i) => i.id === 'gsap-skills').steps.every((s) => s.endsWith(' -g')));
  assert.ok(existsSync(out));
  const prompt = readFileSync(out, 'utf8');
  for (const want of ['Book a demo', 'RevOps leads', 'gsap-skills', 'Never invent']) assert.ok(prompt.includes(want), want);
});

test('every repository in the catalog is listed in references/skill-library.md, and back', () => {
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
  const { REQUIRED_QUESTIONS, VALUES } = await import(pathToFileURL(router).href);
  const doc = readFileSync(join(scripts, '..', 'references', 'design-interview.md'), 'utf8');
  const listed = [...doc.matchAll(/^- \[ \] `([a-zA-Z]+)`/gm)].map((m) => m[1]);
  assert.deepEqual(listed, REQUIRED_QUESTIONS.map((q) => q.field));
  // The example brief shows the values the router accepts, and no others.
  const example = JSON.parse(doc.match(/```json\r?\n([\s\S]*?)```/)[1]);
  for (const [field, allowed] of Object.entries(VALUES)) {
    assert.deepEqual(Array.isArray(example[field]) ? example[field] : example[field].split(' | '), allowed, field);
  }
});

test('an empty answer is not an answer, except where "none" is one', () => {
  const blank = variant({ subject: '', audience: '  ', primaryAction: '' }, { subject: 'user', audience: 'user', primaryAction: 'user' });
  assert.equal(blank.status, 4);
  assert.deepEqual(blank.out.unanswered.map((q) => q.field), ['subject', 'audience', 'primaryAction']);
  assert.equal(variant({ proof: '', brand: '', mood: [], needs: [] }, { proof: 'user', brand: 'user', mood: 'user', needs: 'user' }).status, 0);
});

test('the gate also holds when the skill folder is a link, as installers create for several agents', () => {
  const link = join(mkdtempSync(join(tmpdir(), 'linked-')), 'frontend-taste');
  symlinkSync(join(scripts, '..'), link, 'junction');
  const r = spawnSync('node', [join(link, 'scripts', 'route-skills.mjs'), join(here, 'fixtures', 'briefs', 'round-one-only.json'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 4, 'an unfinished interview must not look finished');
  assert.match(r.stdout, /^STOP\./);
});

test('answers given in words are read as meant: none is empty, no is no, and addresses keep their case', () => {
  const { status, out } = variant({ needs: ['none'], brand: 'None yet', proof: 'nothing', staticAssets: 'no', references: ['https://example.com/Work/AbC'] });
  assert.equal(status, 0);
  assert.ok(!out.installs.some((i) => i.id === 'canvas-design'), '"no" to posters is not a yes');
  assert.match(out.prompt, /https:\/\/example\.com\/Work\/AbC/);
  assert.match(out.prompt, /Proof that exists: none supplied/);
  assert.doesNotMatch(out.prompt, /Must also handle|Brand that is fixed/);
});

test('the prompt asks for GSAP only as far as the answer on motion goes', () => {
  const prompt = (motion) => variant({ motion }).out.prompt;
  assert.doesNotMatch(prompt('none'), /motion-and-graphics\.md\)/);
  assert.match(prompt('subtle'), /small transitions, in CSS\. Use GSAP only if/);
  assert.match(prompt('rich'), /Then animate with GSAP/);
});

test('a value the router does not know stops the run and lists the ones it accepts', () => {
  for (const [changes, extra] of [[{ motion: 'scrolly' }, []], [{ needs: ['froms'] }, []], [{}, ['--host', 'cursor']]]) {
    const r = variant(changes, {}, ...extra);
    assert.equal(r.status, 1, JSON.stringify(changes));
    assert.match(r.stderr, /which is not one of: /);
  }
});

test('"pick for me" keeps the choice and labels it, but never passes made-up proof or brand', () => {
  const { out } = variant({ theme: 'dark', proof: '900 happy clinics', brand: 'Acme blue' }, { theme: 'pick-for-me', proof: 'pick-for-me', brand: 'pick-for-me' });
  assert.match(out.prompt, /Theme: dark \(your pick: they said "pick for me"\)/);
  assert.doesNotMatch(out.prompt, /900 happy clinics|Acme blue/);
});

// The owner's always-installed core set.
test('the core set is listed for every brief and host, before the picks, and does not use up the three picks', () => {
  for (const f of BRIEFS) for (const host of ['claude-code', 'claude-ai', 'codex']) {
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

test('Godly and Kitchen UI are core references for every brief: studied, never installed, Godly first', () => {
  for (const f of BRIEFS) {
    const r = run(`${f}.json`);
    assert.deepEqual(r.coreReferences.map((x) => x.url), ['https://godly.design', 'https://www.dqnamo.com/lab'], f);
    assert.ok(![...r.installs, ...r.others].some((i) => /kitchen|godly/i.test(i.id)), f);
    for (const site of [/godly\.design: always studied, never installed or copied/, /dqnamo\.com\/lab: always studied, never installed or copied/, /browse Godly .*only then write a direction/]) assert.match(r.prompt, site, f);
    assert.deepEqual(r.unresolved, []);
  }
  assert.deepEqual(catalog.coreSet, CORE);
  assert.deepEqual(catalog.entries.filter((e) => e.core).map((e) => e.id).sort(), [...CORE].sort());
  assert.ok(catalog.entries.filter((e) => e.core).every((e) => e.installable && e.license !== 'unknown'));
});

test('Unicorn Studio is offered for interactive graphics, with its setup only when the brief asks for one', () => {
  for (const f of BRIEFS) {
    const r = run(`${f}.json`);
    assert.deepEqual(r.coreTools.map((t) => [t.id, t.wanted]), [['unicorn-studio', false]], f);
    assert.ok(![...r.installs, ...r.others].some((i) => i.id === 'unicorn-studio'), 'it is a tool, not a skill to install');
  }
  const { out } = variant({ needs: ['interactive-graphics'] }, {}, '--host', 'claude-code');
  assert.equal(out.coreTools[0].wanted, true);
  assert.match(out.coreTools[0].setup[0], /^claude mcp add --transport http unicorn-studio https:\/\/mcp\.unicorn\.studio\/mcp$/);
  assert.match(out.coreTools[0].requires, /paid plan/);
  assert.match(out.prompt, /Unicorn Studio, https:\/\/www\.unicorn\.studio: the brief asks for an interactive graphic, so make it there/);
  assert.match(out.prompt, /ask before connecting/);
});

test('installing never wipes this skill or pulls in a whole repository', () => {
  for (const e of catalog.entries.filter((x) => x.installable)) {
    assert.ok(e.skillsPath && e.skills && e.skills.length, `${e.id} names its skills`);
    // Two skills with one name share a folder, so the second install replaces the first.
    assert.ok(!e.skills.includes('frontend-taste'), `${e.id} would replace this skill`);
  }
  const everything = catalog.entries.filter((e) => e.installable && !e.core).map((e) => e.id).join(',');
  for (const i of run('plain-landing.json', '--host', 'claude-code', '--add', everything).installs) {
    for (const s of i.steps.filter((x) => x.startsWith('npx '))) assert.match(s, / --skill [a-z0-9-]+ -a claude-code$/, i.id);
  }
});

// The install step also offers every other installable skill, with what it does, to add on request.
test('other installable skills are listed with a description; read-only repos never appear among them', () => {
  const r = run('plain-landing.json');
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

// From the MakeUseOf review of five design skills (2026-12): start with Anthropic's frontend-design,
// finish with break-ui, and call Impeccable when a working app still looks generic.
test('break-ui is in the core set on its own, installed by name, and never twice through the emil-skills pick', () => {
  for (const f of BRIEFS) {
    const r = run(`${f}.json`, '--host', 'claude-code');
    const breakUi = r.installs.filter((i) => i.skills.includes('break-ui'));
    assert.equal(breakUi.length, 1, `${f}: break-ui installed exactly once`);
    assert.equal(breakUi[0].id, 'break-ui');
    assert.ok(breakUi[0].core);
    assert.deepEqual(breakUi[0].steps, ['npx skills add emilkowalski/skills --skill break-ui -a claude-code']);
    assert.match(r.prompt, /break-ui \(Emil Kowalski\), from emilkowalski\/skills: installed for every brief\. Apply it here only if it fits: run it in step 9/, f);
  }
  const emil = catalog.entries.find((e) => e.id === 'emil-skills');
  assert.ok(!emil.skills.includes('break-ui'));
  const app = variant({ deliverable: 'web-app' }, {}, '--host', 'claude-code').out;
  assert.ok(app.installs.some((i) => i.id === 'emil-skills' && !i.skills.includes('break-ui')));
});

test('Impeccable is picked for a redesign, with its slow run, scope and design-hook cautions carried along', () => {
  const r = run('redesign-app.json', '--host', 'claude-code');
  const imp = r.installs.find((i) => i.id === 'impeccable');
  assert.ok(imp && !imp.core, 'a pick for this brief, not the core set');
  assert.match(imp.apply, /keep its fixes inside the brief/);
  assert.match(imp.requires, /design hook .* only with the person's yes/);
  assert.ok(!picks(run('plain-landing.json')).some((i) => i.id === 'impeccable'), 'not on a quiet new page');
});

// The owner renamed this skill Frontend Taste (2026-12-24), so Anthropic's frontend-design no longer
// shares its folder and installs with the core set. This skill leads; Anthropic's is its base.
test('Anthropic frontend-design installs first in the core set under its own name, and this skill leads', () => {
  for (const host of ['claude-code', 'claude-ai', 'codex']) {
    const r = run('plain-landing.json', '--host', host);
    const a = r.installs[0];
    assert.equal(a.id, 'frontend-design-anthropic', host);
    assert.ok(a.core && a.skills.length === 1 && a.skills[0] === 'frontend-design', host);
    if (host === 'claude-code') assert.deepEqual(a.steps, ['npx skills add anthropics/skills --skill frontend-design -a claude-code']);
    assert.ok(!r.readOnly.some((x) => x.id === 'frontend-design-anthropic'), `${host}: listed once`);
    assert.match(r.prompt, /Use the Frontend Taste skill \(frontend-taste\) for this work/);
    assert.match(r.prompt, /Anthropic frontend-design, from anthropics\/skills: installed for every brief/);
  }
  const skillMd = readFileSync(join(scripts, '..', 'SKILL.md'), 'utf8');
  assert.match(skillMd, /^name: frontend-taste$/m);
  assert.match(skillMd, /this skill leads the work/);
  assert.match(skillMd, /## Working with Anthropic's frontend-design/);
});
