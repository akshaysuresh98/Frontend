// Run with: node --test tests/*.test.mjs
// The studio team: job descriptions, the sizes, the briefs each specialist starts with, and the stage gates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ALL_WIDTHS, IDEA_PARTS, PLAN_PARTS, SIZES, STAGES, learning, missingParts, overlaps, planTeam, reviewFields, roles, sizeOf } from '../skills/frontend-taste/scripts/team.mjs';
import { frontmatterProblems } from './helpers.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const skill = join(here, '..', 'skills', 'frontend-taste');
const script = join(skill, 'scripts', 'team.mjs');
const catalog = JSON.parse(readFileSync(join(skill, 'scripts', 'skill-catalog.json'), 'utf8'));
const fixture = (name) => JSON.parse(readFileSync(join(here, 'fixtures', 'briefs', `${name}.json`), 'utf8'));
const BRIEFS = ['scroll-story-next', 'poster', 'portfolio-3d', 'plain-landing', 'redesign-app'];
const teamDoc = readFileSync(join(skill, 'references', 'team.md'), 'utf8');
const agentRuns = (b) => b.stages.flatMap((s) => [...s.makes, ...s.checks]).filter((x) => x.as === 'agent').length;
const project = (brief) => {
  const dir = mkdtempSync(join(tmpdir(), 'team-'));
  if (brief) writeFileSync(join(dir, 'design-brief.json'), JSON.stringify(brief));
  return dir;
};
const run = (cwd, ...args) => { const r = spawnSync('node', [script, ...args], { cwd, encoding: 'utf8' }); return { status: r.status, out: r.stdout, err: r.stderr }; };
const put = (dir, path, text = 'x') => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };

test('every specialist has one job description with the same parts, and a plugin manifest lists them', () => {
  const files = readdirSync(join(skill, 'agents')).sort();
  assert.deepEqual(files, roles.map((r) => `${r.id}.md`).sort());
  for (const r of roles) {
    const text = readFileSync(join(skill, 'agents', `${r.id}.md`), 'utf8');
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
    assert.deepEqual(frontmatterProblems(fm), [], r.id);
    assert.equal(fm.match(/^name:\s*(.+)$/m)[1].trim(), r.id);
    const description = fm.match(/^description:\s*(.+)$/m)[1].trim();
    assert.ok(description.length <= 220, `${r.id}: every description is loaded in every session, so keep it short`);
    for (const part of ['**Your job:**', '**Not your job:**', '**You take in:**', '**You hand over', '**Good enough when:**', '**Not needed when:**']) assert.ok(text.includes(part), `${r.id} has no ${part}`);
    assert.ok(teamDoc.includes(`**${r.title}**`), `${r.title} is not in references/team.md`);
    // Nobody but the lead starts helpers.
    const tools = fm.match(/^tools:\s*(.+)$/m)?.[1];
    assert.ok(tools ? !/\bAgent\b/.test(tools) : /^disallowedTools:.*\bAgent\b/m.test(fm), `${r.id} could start helpers of its own`);
  }
  const manifest = JSON.parse(readFileSync(join(skill, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.equal(manifest.name, 'frontend-taste');
});

test('reviewers cannot edit the work they judge', () => {
  const fm = (id) => readFileSync(join(skill, 'agents', `${id}.md`), 'utf8').split('---')[1];
  assert.match(fm('critic'), /^tools: Read, Glob$/m);
  assert.ok(!/\b(?:Write|Edit)\b/.test(fm('producer').match(/^tools:.*$/m)[0]));
  assert.match(fm('tester'), /^disallowedTools:.*\bEdit\b/m);
});

test('every installable skill has a specialist who learns it, and every name exists in the catalog', () => {
  const learnt = new Map();
  for (const r of roles) {
    for (const [id, names] of Object.entries(r.skills)) {
      const e = catalog.entries.find((x) => x.id === id);
      assert.ok(e && e.installable, `${r.id}: ${id} is not an installable catalog entry`);
      for (const n of names) { assert.ok(e.skills.includes(n), `${r.id}: ${id} has no skill called ${n}`); learnt.set(`${id}/${n}`, r.id); }
    }
    for (const id of r.study) assert.ok(catalog.entries.some((e) => e.id === id && !e.installable), `${r.id}: ${id} is not a read-only entry`);
    for (const id of r.libraries) assert.ok(catalog.entries.some((e) => e.id === id && e.kind === 'library'), `${r.id}: ${id} is not a library`);
    for (const f of r.references) assert.ok(existsSync(join(skill, f)), `${r.id}: ${f}`);
  }
  for (const e of catalog.entries.filter((x) => x.installable)) for (const s of e.skills) assert.ok(learnt.has(`${e.id}/${s}`), `nobody learns ${s} from ${e.id}`);
  for (const e of catalog.entries.filter((x) => x.kind === 'library' && !x.installable)) assert.ok(roles.some((r) => r.libraries.includes(e.id) || r.study.includes(e.id)), `nobody uses ${e.id}`);
});

test('references/team.md names every stage and size, and gives the parts the gates look for', () => {
  for (const s of ['Brief', 'Idea', 'Direction', 'First screen', 'Whole page', 'Checks', 'Hand-over']) assert.match(teamDoc, new RegExp(`\\| \\d\\. ${s} \\|`));
  for (const s of SIZES) assert.match(teamDoc, new RegExp(`\\*\\*${s}`, 'i'));
  assert.ok(teamDoc.includes(PLAN_PARTS.join(', ')), 'the DESIGN.md headings differ from the ones the gate checks');
  const strategist = readFileSync(join(skill, 'agents', 'brand-strategist.md'), 'utf8');
  for (const p of IDEA_PARTS) assert.ok(strategist.includes(`**${p}:**`), p);
  assert.equal(STAGES.length, 7);
});

test('the widths are the same ones the screenshot script sweeps', () => {
  const sweep = readFileSync(join(skill, 'scripts', 'render.mjs'), 'utf8').match(/const SWEEP = '([\d,]+)'/)[1];
  assert.equal(ALL_WIDTHS.join(','), sweep);
});

test('the team is sized to the job, and says who is not needed', () => {
  assert.equal(sizeOf(fixture('poster')).size, 'solo');
  assert.equal(sizeOf(fixture('plain-landing')).size, 'small');
  assert.equal(sizeOf(fixture('redesign-app')).size, 'small');
  assert.equal(sizeOf(fixture('scroll-story-next')).size, 'full');
  const small = planTeam({ ...fixture('plain-landing'), host: 'claude-code' });
  assert.equal(small.runs.planned, 3);
  for (const id of ['motion-designer', 'animator', 'graphic-artist', 'design-systems']) assert.ok(small.notNeeded.some((n) => n.role === id), id);
  const story = planTeam(fixture('scroll-story-next'));
  assert.equal(story.stages.find((s) => s.id === 'direction').makes.filter((m) => m.route).length, 3);
  assert.ok(story.stages.find((s) => s.id === 'build').makes.some((m) => m.role === 'motion-designer' && m.as === 'agent'));
  assert.equal(planTeam(fixture('poster')).runs.planned, 0);
  assert.ok(!planTeam(fixture('poster')).stages.some((s) => s.checks.some((c) => c.role === 'tester')), 'a picture has nothing to press');
});

test('the person can cap the helpers, and the review of the finished page goes last', () => {
  const brief = { ...fixture('scroll-story-next'), needs: ['video'] };
  const all = planTeam(brief).runs.planned;
  for (let max = all; max >= 0; max--) {
    const b = planTeam(brief, { maxRuns: max });
    assert.ok(b.runs.planned <= max && b.runs.planned === agentRuns(b), `${max}`);
    assert.equal(b.cut.length > 0, max < all);
    if (max >= 1) assert.ok(b.stages.find((s) => s.id === 'checks').checks.some((c) => c.role === 'critic' && c.as === 'agent'), `no critic at ${max}`);
    if (max >= 3) assert.ok(b.stages.find((s) => s.id === 'checks').checks.every((c) => c.as === 'agent'), `no tester at ${max}`);
  }
});

test('nobody shares a file while working at the same time, the page has one maker, and only the lead writes the plan', () => {
  for (const f of BRIEFS) for (const size of [undefined, ...SIZES]) {
    const b = planTeam({ ...fixture(f), needs: [...(fixture(f).needs || []), 'video', 'illustration', 'design-system'] }, { size });
    assert.deepEqual(overlaps(b), [], `${f} ${size}`);
    for (const s of b.stages) for (const m of s.makes) {
      if (m.writes.includes('DESIGN.md') || m.writes.includes('design-brief.json')) assert.equal(m.as, 'lead', `${f}: ${m.role}`);
      if (m.writes.includes(b.page) && m.as === 'agent') assert.equal(m.role, 'motion-designer', f);
    }
  }
  assert.equal(overlaps({ stages: [{ id: 'x', makes: [{ role: 'a', wave: 1, writes: ['f'] }, { role: 'b', wave: 1, writes: ['f'] }] }] }).length, 1, 'the check itself finds an overlap');
});

test('claude.ai and --no-agents get the same stages in one session', () => {
  const brief = fixture('scroll-story-next');
  const alone = planTeam({ ...brief, host: 'claude-ai' });
  assert.equal(agentRuns(alone), 0);
  assert.deepEqual(alone.stages.map((s) => s.id), planTeam(brief).stages.map((s) => s.id));
  assert.equal(agentRuns(planTeam(brief, { agents: false })), 0);
});

test('the plan says what the helpers cost, and offers the smaller choice when it is a full team', () => {
  const dir = project(fixture('scroll-story-next'));
  const full = run(dir, 'plan', 'design-brief.json').out;
  assert.match(full, /Helper agents this starts: 10\..*roughly 2\.3 million.*--size small/);
  const small = run(dir, 'plan', 'design-brief.json', '--size', 'small').out;
  assert.match(small, /roughly 0\.9 million/);
  assert.ok(!/--size small/.test(small));
});

test('a plan waits for the interview, like the router', () => {
  const dir = project(fixture('round-one-only'));
  const r = run(dir, 'plan', 'design-brief.json');
  assert.equal(r.status, 4);
  assert.match(r.err, /no answer from the person/);
  assert.ok(!existsSync(join(dir, 'design-team')));
});

test('a brief gives a specialist only its own job, skills and files', () => {
  const dir = project(fixture('scroll-story-next'));
  assert.equal(run(dir, 'plan', 'design-brief.json').status, 0);
  const motion = run(dir, 'brief', 'motion-designer', '--stage', 'build').out;
  assert.match(motion, /agents.motion-designer\.md/);
  assert.match(motion, /gsap-core: https:\/\/raw\.githubusercontent\.com\/greensock\/gsap-skills\/[0-9a-f]{40}\//, 'not installed here, so it points at the checked commit');
  assert.ok(!/hallmark|cinetic|break-ui/.test(motion), 'other people\'s skills stay out');
  assert.match(motion, /Write only: index\.html, design-team\/motion\.md/);
  const routes = ['a', 'b', 'c'].map((x) => run(dir, 'brief', 'art-director', '--stage', 'direction', '--route', x).out);
  assert.equal(new Set(routes.map((t) => t.match(/Start from [^.]+/)[0])).size, 3, 'each route starts somewhere else');
  const critic = run(dir, 'brief', 'critic', '--stage', 'checks').out;
  assert.match(critic, /Write nothing/);
  assert.ok(!/https:\/\/raw/.test(critic), 'the critic has no web access');
  for (const t of [motion, critic, ...routes]) { assert.match(t, /Keep it lean/); assert.match(t, /Do not: ask the person anything, install/); assert.ok(t.length < 6000, `${t.length} characters`); }
  assert.equal(run(dir, 'brief', 'animator', '--stage', 'build').status, 1, 'no animator in this plan');
  // An installed skill is read from where it was installed.
  put(dir, '.claude/skills/gsap-core/SKILL.md');
  assert.match(run(dir, 'brief', 'motion-designer', '--stage', 'build').out, /gsap-core: .*\.claude.skills.gsap-core.SKILL\.md/);
  assert.ok(learning('producer', fixture('plain-landing')).first.length === 0);
});

test('a document with an empty or missing part does not pass', () => {
  const idea = IDEA_PARTS.map((p) => `- **${p}:** something real about it`).join('\n');
  assert.deepEqual(missingParts(idea, IDEA_PARTS), []);
  assert.deepEqual(missingParts(idea.replace('**Proof:** something real about it', '**Proof:** TBD'), IDEA_PARTS), ['Proof']);
  assert.deepEqual(missingParts(PLAN_PARTS.filter((p) => p !== 'Phone').map((p) => `## ${p}\n\ntext here`).join('\n'), PLAN_PARTS), ['Phone']);
  assert.deepEqual(reviewFields('```\nverdict: pass\n320: fine\n**lowest score:** 4\n```'), { verdict: 'pass', 320: 'fine', 'lowest score': '4' });
});

// A finished "checks" stage for a page with rich motion.
const finished = () => {
  const dir = project(fixture('scroll-story-next'));
  run(dir, 'plan', 'design-brief.json');
  put(dir, 'index.html', '<h1>x</h1>');
  const past = new Date(Date.now() - 60000);
  utimesSync(join(dir, 'index.html'), past, past);
  for (const w of ALL_WIDTHS) put(dir, `design-team/shots/checks/${w}-fold.png`);
  put(dir, 'design-team/shots/checks/390-motion-1.png');
  put(dir, 'design-team/reviews/checks-critic.md', 'verdict: pass\nreviewer: critic\nindependent: yes\nlowest score: 4\nmotion score: 4\n');
  put(dir, 'design-team/reviews/checks-tester.md', ['verdict: pass', 'reviewer: tester', 'independent: yes', ...ALL_WIDTHS.map((w) => `${w}: holds`), 'resize: holds', 'keyboard: all reached', 'reduced motion: still', 'long content: fine', 'touch: fine', 'console: clean'].join('\n'));
  return dir;
};
const change = (dir, file, from, to) => { const p = join(dir, file); const t = readFileSync(p, 'utf8'); assert.ok(t.includes(from)); writeFileSync(p, t.replace(from, to)); };

test('the last check passes only on complete, fresh reviews by somebody else', () => {
  const ok = finished();
  assert.equal(run(ok, 'gate', 'checks').status, 0, run(ok, 'gate', 'checks').out);
  const cases = [
    ['a width nobody looked at', (d) => change(d, 'design-team/reviews/checks-tester.md', '900: holds\n', ''), /not reported on 900 px/],
    ['no picture at one width', (d) => rmSync(join(d, 'design-team/shots/checks/1180-fold.png')), /no picture at 1180 px/],
    ['the window was never resized', (d) => change(d, 'design-team/reviews/checks-tester.md', 'resize: holds', 'resize: not tested, no browser'), /nobody resized the window/],
    ['the maker reviewed it', (d) => change(d, 'design-team/reviews/checks-critic.md', 'independent: yes', 'independent: no'), /not independent/],
    ['a score under 4', (d) => change(d, 'design-team/reviews/checks-critic.md', 'lowest score: 4', 'lowest score: 3'), /lowest score is 3/],
    ['motion only hinted at', (d) => change(d, 'design-team/reviews/checks-critic.md', 'motion score: 4', 'motion score: 3'), /asks for scroll-story motion/],
    ['no picture of it moving', (d) => rmSync(join(d, 'design-team/shots/checks/390-motion-1.png')), /no picture of the page moving/],
    ['a finding still open', (d) => change(d, 'design-team/reviews/checks-critic.md', 'verdict: pass', 'verdict: fix'), /says "fix"/],
    ['the page changed afterwards', (d) => { const later = new Date(Date.now() + 60000); utimesSync(join(d, 'index.html'), later, later); }, /changed after the design critic looked/],
  ];
  for (const [name, spoil, message] of cases) {
    const d = finished(); spoil(d);
    const r = run(d, 'gate', 'checks');
    assert.equal(r.status, 6, name); assert.match(r.out, message, name);
  }
});

test('a page nobody saw never passes, and the hand-over has to say so', () => {
  const d = finished();
  rmSync(join(d, 'design-team/shots'), { recursive: true });
  rmSync(join(d, 'design-team/reviews/checks-critic.md'));
  put(d, 'design-team/not-seen.md', 'no browser here');
  const r = run(d, 'gate', 'checks');
  assert.equal(r.status, 6);
  assert.match(r.out, /built, not visually checked/);
  assert.match(r.out, /nobody has judged how it looks/);
});

test('earlier gates name what is missing, and status runs in an installed copy', () => {
  const dir = project(fixture('scroll-story-next'));
  cpSync(skill, join(dir, '.claude', 'skills', 'frontend-taste'), { recursive: true });
  const local = (...a) => spawnSync('node', [join('.claude', 'skills', 'frontend-taste', 'scripts', 'team.mjs'), ...a], { cwd: dir, encoding: 'utf8' });
  assert.equal(local('plan', 'design-brief.json').status, 0);
  assert.equal(local('gate', 'brief').status, 0);
  assert.match(local('gate', 'idea').stdout, /idea\.md does not exist/);
  assert.match(local('gate', 'direction').stdout, /route a is not finished/);
  assert.match(local('gate', 'build').stdout, /motion designer has not delivered design-team\/motion\.md/);
  assert.match(local('status').stdout, /passed\s+Brief/);
  assert.equal(local('gate', 'nonsense').status, 1);
});
