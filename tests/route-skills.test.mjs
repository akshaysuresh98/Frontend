// Run with: node --test tests/*.test.mjs
// The Map my design router: answers in, skills, install steps and a drafted prompt out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, existsSync, symlinkSync } from 'node:fs';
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
  assert.ok(gsap.steps.includes('npx skills@1.12.2 add greensock/gsap-skills#aed9cfd3277740755f6bfc1155c7aa645403b760 --skill gsap-scrolltrigger -a claude-code'));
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
  // Repository names may hold dots (two.js, transitions.dev); a dot that ends a sentence is not part of one.
  const inLibrary = new Set([...library.matchAll(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/g)].map((m) => m[1].replace(/\.+$/, '').toLowerCase()));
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
  assert.deepEqual(by.astryx.steps, ['npx skills@1.12.2 add meta/astryx#c60139722e88af05c3e05a4c67029416ec59618c --skill astryx -a claude-code']);
  assert.match(by.astryx.apply, /React project/);
  assert.match(by.astryx.requires, /astryx CLI/);
  assert.equal(by['21st-dev'].needsAccount, true);
  assert.ok(by.hairline.steps.includes('npx skills@1.12.2 add lucasmarkes/hairline#034f4bf9902c6adcf3cf39d82f85e6010cb4e094 --skill hairline-create -a claude-code'));
  assert.ok(by.hallmark.steps.includes('npx skills@1.12.2 add nutlope/hallmark#04977e15f3dfd6ee4b74c887dac3eb52665d6c92 --skill hallmark -a claude-code'));
  assert.match(r.prompt, /Core set \(all installed/);
});

test('Godly, Inspora and Kitchen UI are core references for every brief: studied, never installed, Godly first', () => {
  for (const f of BRIEFS) {
    const r = run(`${f}.json`);
    assert.deepEqual(r.coreReferences.map((x) => x.url), ['https://godly.design', 'https://www.inspora.design', 'https://www.dqnamo.com/lab'], f);
    assert.ok(![...r.installs, ...r.others].some((i) => /kitchen|godly|inspora/i.test(i.id)), f);
    for (const site of [/godly\.design: always studied, never installed or copied/, /dqnamo\.com\/lab: always studied, never installed or copied/, /browse Godly .*only then write a direction/, /inspora\.design: always studied, never installed or copied/]) assert.match(r.prompt, site, f);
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
  assert.deepEqual(added.steps, ['npx skills@1.12.2 add anthropics/skills#c82f95bc9d46711013adb11f692bcd915f559ce0 --skill canvas-design -a claude-code']);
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
    assert.deepEqual(breakUi[0].steps, ['npx skills@1.12.2 add emilkowalski/skills#82d613b20ae1ef6e8c1951232d8f8edabf784f95 --skill break-ui -a claude-code']);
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
    if (host === 'claude-code') assert.deepEqual(a.steps, ['npx skills@1.12.2 add anthropics/skills#719bc4d770751e89b8937629f83a2f87bcdef070 --skill frontend-design -a claude-code']);
    assert.ok(!r.readOnly.some((x) => x.id === 'frontend-design-anthropic'), `${host}: listed once`);
    assert.match(r.prompt, /Use the Frontend Taste skill \(frontend-taste\) for this work/);
    assert.match(r.prompt, /Anthropic frontend-design, from anthropics\/skills: installed for every brief/);
  }
  const skillMd = readFileSync(join(scripts, '..', 'SKILL.md'), 'utf8');
  assert.match(skillMd, /^name: frontend-taste$/m);
  assert.match(skillMd, /this skill leads the work/);
  assert.match(skillMd, /## Working with Anthropic's frontend-design/);
});

// Audit plan, P0 (2026-12-28): every install is pinned to the commit that was read, with a fixed installer.
test('every install command is pinned to a checked commit and a fixed installer version', () => {
  for (const e of catalog.entries.filter((x) => x.installable)) assert.match(e.pin || '', /^[0-9a-f]{40}$/, `${e.id} has a full commit pin`);
  const everything = catalog.entries.filter((e) => e.installable && !e.core).map((e) => e.id).join(',');
  for (const host of ['claude-code', 'codex', 'claude-ai']) {
    for (const i of run('plain-landing.json', '--host', host, '--add', everything).installs) {
      const joined = i.steps.join('\n');
      assert.ok(joined.includes(i.pin), `${host} ${i.id}: uses its pin`);
      assert.doesNotMatch(joined, /@latest|--depth 1/, `${host} ${i.id}: nothing floats`);
      if (host === 'claude-code') for (const s of i.steps) assert.match(s, new RegExp(`^npx skills@1\\.12\\.2 add ${i.repo}#${i.pin} --skill [a-z0-9-]+ -a claude-code$`));
    }
  }
  // A skill that sits at the top of its repository is copied whole, without the .git folder.
  const root = run('plain-landing.json', '--host', 'codex', '--add', 'no-slop-ui').installs.find((i) => i.id === 'no-slop-ui');
  assert.ok(root.steps.some((s) => /^rsync -a --exclude \.git \/tmp\/no-slop-ui\/ ~\/\.agents\/skills\/no-slop-ui\/$/.test(s)));
});

// Every Markdown file in the skill, and the README: an agent may copy any command it finds there.
export function unpinnedCommands(text) {
  const bad = [];
  for (const line of text.split('\n')) {
    if (/\b(?:npx|npm|pnpm|yarn|bunx)\b[^`]*@latest/.test(line)) bad.push(line.trim());
    // A skills install must name the installer version and a full commit, for this repository's own skill too.
    for (const m of line.matchAll(/`?npx\s+(skills(?:@\S+)?)\s+add\s+(\S+)[^`]*`?/g)) {
      const [, cli, source] = m;
      if (cli !== 'skills@1.12.2') bad.push(m[0]);
      else if (!/#[0-9a-f]{40}$/.test(source) && !/^(?:akshaysuresh98\/Frontend|owner\/repo#<commit>|<repo>#<commit>)/.test(source)) bad.push(m[0]);
    }
  }
  return bad;
}

const markdownUnder = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? markdownUnder(join(dir, d.name)) : d.name.endsWith('.md') ? [join(dir, d.name)] : []));

test('no unpinned install command anywhere the skill tells an agent what to run', () => {
  const files = [...markdownUnder(join(here, '..', 'skills')), join(here, '..', 'README.md')];
  assert.ok(files.some((f) => f.endsWith('skill-library.md')));
  for (const f of files) assert.deepEqual(unpinnedCommands(readFileSync(f, 'utf8')), [], f);
  for (const e of catalog.entries.filter((x) => x.install)) assert.doesNotMatch(e.install, /@latest/, e.id);
  // The check itself catches the forms that slipped through before.
  assert.equal(unpinnedCommands('for example `npx skills add greensock/gsap-skills --skill gsap-scrolltrigger -a claude-code`.').length, 1);
  assert.equal(unpinnedCommands('`npx skills add cloudai-x/threejs-skills`').length, 1);
  assert.equal(unpinnedCommands('`npx skills@latest add a/b`').length, 2);
});

// The 14 animation and graphics libraries are code for the project, never skills to install.
test('libraries are suggested by need, with pinned versions, and never offered as skills', () => {
  const libs = catalog.entries.filter((e) => e.kind === 'library');
  assert.ok(libs.length >= 13);
  for (const l of libs) {
    assert.ok(l.package && l.install && l.license && l.useWhen, `${l.id} has package, install, licence and when to use it`);
    if (l.id !== 'two-js') assert.equal(l.installable, false, `${l.id} is not a skill`);
    assert.match(l.install, /(?:@|==)\d/, `${l.id} installs a fixed version`);
  }
  const plain = run('plain-landing.json');
  assert.deepEqual(plain.libraries, [], 'a plain page needs no extra library');
  assert.ok(!plain.others.some((o) => catalog.entries.find((e) => e.id === o.id).kind === 'library' && o.id !== 'two-js'));
  const video = variant({ stack: 'next', needs: ['video', 'diagram'] }).out;
  assert.deepEqual(video.libraries.map((l) => l.id), ['motion-canvas', 'remotion-skills', 'manim']);
  assert.match(video.libraries[1].reason, /company licence/);
  assert.ok(video.installs.some((i) => i.id === 'cinetic'), 'a video brief picks Cinetic');
  assert.match(video.prompt, /## Libraries for this brief[\s\S]*Install with: npm install @motion-canvas\/core@3\.17\.2/);
  const assets = variant({ needs: ['lottie', 'gif', 'canvas-graphics'] }).out;
  assert.deepEqual(assets.libraries.map((l) => l.id), ['lottie-web', 'gifenc', 'two-js']);
  assert.ok(assets.installs.some((i) => i.id === 'two-js'), 'two.js also brings its own skill');
  assert.deepEqual(variant({ motion: 'none' }).out.keepIfPresent, []);
  assert.ok(plain.keepIfPresent.some((k) => k.id === 'motion'), 'a project that already uses Motion keeps it');
});

test('the new skills are picked for their jobs, and only one per group', () => {
  assert.ok(picks(variant({ deliverable: 'dashboard' }).out).some((i) => i.id === 'no-slop-ui'));
  assert.ok(picks(variant({ deliverable: 'web-app', stack: 'react', needs: ['ai-product-ui'] }).out).some((i) => i.id === 'affectui'));
  assert.ok(!picks(variant({ deliverable: 'web-app', stack: 'vue', needs: ['ai-product-ui'] }).out).some((i) => i.id === 'affectui'), 'affectUI is React only');
  assert.ok(picks(variant({ deliverable: 'web-app', motion: 'subtle' }).out).some((i) => i.id === 'transitions-dev'));
  // A new product with no brand that starts from mood images: two direction skills fit, one goes in.
  const both = variant({ brand: '', sources: undefined, needs: ['mood-images'] }, { brand: 'user' }).out;
  const direction = picks(both).filter((i) => ['taste-skill', 'no-slop-design', 'ui-ux-pro-max'].includes(i.id));
  assert.equal(direction.length, 1, `one direction skill, got ${direction.map((d) => d.id).join(', ')}`);
  const review = picks(run('redesign-app.json')).filter((i) => ['impeccable', 'design-anti-slop'].includes(i.id));
  assert.deepEqual(review.map((r) => r.id), ['impeccable']);
});

test('only Anthropic frontend-design is read on every brief; every core skill still installs', () => {
  const r = run('plain-landing.json');
  assert.deepEqual(r.installs.filter((i) => i.core).map((i) => i.id), CORE);
  const upFront = r.installs.filter((i) => /^every brief/.test(i.read || '')).map((i) => i.id);
  assert.deepEqual(upFront, ['frontend-design-anthropic']);
  assert.match(r.prompt, /Anthropic frontend-design, from anthropics\/skills: installed for every brief\. Read it on every brief/);
});

test('the printed list says when each installed skill is read, as the prompt does', () => {
  const r = runRaw('scroll-story-next.json');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\n  read: every brief, before the plan/);
  assert.match(r.stdout, /\n  read: step 9, on screens that show data/);
});

test('a motion-led landing page gets Emil\'s motion skills and transitions.dev; a product demo needs no Unicorn Studio', () => {
  const brief = JSON.parse(readFileSync(join(here, 'fixtures', 'briefs', 'plain-landing.json'), 'utf8'));
  Object.assign(brief, { motion: 'rich', needs: ['product-demo'] });
  const file = join(mkdtempSync(join(tmpdir(), 'ft-')), 'brief.json');
  writeFileSync(file, JSON.stringify(brief));
  const r = JSON.parse(execFileSync('node', [router, file, '--json']).toString());
  const emil = r.installs.find((i) => i.id === 'emil-skills');
  assert.ok(emil, 'Emil\'s skills are picked');
  for (const s of ['animate', 'choreograph', 'review-animations']) assert.ok(emil.skills.includes(s), s);
  assert.ok(r.installs.some((i) => i.id === 'transitions-dev'), 'transitions.dev comes with them');
  assert.ok(!r.coreTools.some((t) => t.wanted), 'a product demo is built in code, so Unicorn Studio is not wanted');
});
