// doctor.mjs finds this skill's old copies from before the rename and leaves Anthropic's frontend-design alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const doctor = join(here, '..', 'skills', 'frontend-taste', 'scripts', 'doctor.mjs');
const run = (cwd, home, ...extra) => spawnSync('node', [doctor, '--home', home, '--json', ...extra], { cwd, encoding: 'utf8' });

function setup() {
  // On macOS the temp folder is reached through a link (/var is /private/var), and the working folder is reported
  // by its real path, so use the real path throughout.
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'doctor-')));
  const project = join(root, 'project');
  const home = join(root, 'home');
  // An old copy of this skill in the project, still called frontend-design.
  const old = join(project, '.claude', 'skills', 'frontend-design');
  mkdirSync(join(old, 'scripts'), { recursive: true });
  writeFileSync(join(old, 'SKILL.md'), '---\nname: frontend-design\ndescription: Designs, builds, redesigns, or reviews web interfaces to a senior-designer standard. Say "Map my design".\n---\n');
  writeFileSync(join(old, 'scripts', 'route-skills.mjs'), '');
  // Anthropic's frontend-design, installed for all projects: it belongs there.
  const anthropic = join(home, '.claude', 'skills', 'frontend-design');
  mkdirSync(anthropic, { recursive: true });
  writeFileSync(join(anthropic, 'SKILL.md'), '---\nname: frontend-design\ndescription: Guidance for distinctive, intentional visual design.\n---\n');
  // This skill under its new name.
  mkdirSync(join(home, '.claude', 'skills', 'frontend-taste'), { recursive: true });
  return { project, home, old, anthropic };
}

test('reports the old copy, recognises Anthropic\'s skill, and changes nothing without --clean', () => {
  const { project, home, old, anthropic } = setup();
  const r = run(project, home);
  assert.equal(r.status, 5);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(out.stale, [old]);
  assert.equal(out.found.find((f) => f.path === anthropic).kind, 'anthropic');
  assert.ok(out.found.some((f) => f.kind === 'frontend-taste'));
  assert.deepEqual(out.removed, []);
  assert.ok(existsSync(old));
});

test('--clean removes only the old copy', () => {
  const { project, home, old, anthropic } = setup();
  const r = run(project, home, '--clean');
  assert.equal(r.status, 0);
  assert.deepEqual(JSON.parse(r.stdout).removed, [old]);
  assert.ok(!existsSync(old));
  assert.ok(existsSync(join(anthropic, 'SKILL.md')), "Anthropic's skill is left alone");
  assert.equal(run(project, home).status, 0, 'nothing stale afterwards');
});
