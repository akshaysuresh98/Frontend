// Run with: node --test tests/*.test.mjs
// Installers copy only skills/frontend-taste, so everything the skill points to must live inside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const skill = join(here, '..', 'skills', 'frontend-taste');
const docs = [join(skill, 'SKILL.md'), ...readdirSync(join(skill, 'references')).map((f) => join(skill, 'references', f))];

test('every reference and script the skill names exists inside the skill folder', () => {
  const missing = [];
  for (const doc of docs) {
    for (const m of readFileSync(doc, 'utf8').matchAll(/\b((?:references|scripts)\/[a-z0-9-]+\.(?:md|mjs))\b/g)) {
      if (!existsSync(join(skill, m[1]))) missing.push(`${m[1]} (named in ${basename(doc)})`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the skill does not point outside its folder', () => {
  for (const doc of docs) {
    const text = readFileSync(doc, 'utf8');
    assert.ok(!/\bdocs\/research\//.test(text), `${doc} links into docs/, which installs do not copy`);
    assert.ok(!/CONTRIBUTING\.md/.test(text), `${doc} links to CONTRIBUTING.md, which installs do not copy`);
  }
});

test('frontmatter is valid', () => {
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  assert.ok(fm, 'SKILL.md starts with frontmatter');
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  const description = fm[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, 'frontend-taste', 'name matches the folder');
  assert.ok(description && description.length <= 1024, 'description is present and at most 1024 characters');
});

// A strict YAML loader rejects a plain value that holds ": " or " #", or starts with an indicator, and
// may then refuse the skill or drop its description. This checks the same rules without a dependency.
export function frontmatterProblems(block) {
  const problems = [];
  const seen = new Set();
  for (const line of block.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = line.match(/^([a-z][a-z0-9-]*):(?: (.*))?$/);
    if (!m) { problems.push(`not a one-line key: value pair: ${line.slice(0, 60)}`); continue; }
    const [, key, raw = ''] = m;
    if (seen.has(key)) problems.push(`${key} appears twice`);
    seen.add(key);
    const value = raw.trim();
    if (/^"/.test(value)) { if (!/^"(?:[^"\\]|\\.)*"$/.test(value)) problems.push(`${key}: unbalanced double quotes`); continue; }
    if (/^'/.test(value)) { if (!/^'(?:[^']|'')*'$/.test(value)) problems.push(`${key}: unbalanced single quotes`); continue; }
    if (/^[-?:,\[\]{}#&*!|>%@`]/.test(value)) problems.push(`${key}: a plain value cannot start with ${value[0]}`);
    if (/: /.test(value) || /:$/.test(value)) problems.push(`${key}: a plain value cannot hold ": " (quote it or reword)`);
    if (/ #/.test(value)) problems.push(`${key}: " #" starts a comment in a plain value`);
  }
  return problems;
}

test('frontmatter is strict YAML that any skill loader can read', () => {
  const fm = readFileSync(join(skill, 'SKILL.md'), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)[1];
  assert.deepEqual(frontmatterProblems(fm), []);
  // The check itself catches the mistake that slipped into the rename commit.
  assert.ok(frontmatterProblems('name: x\ndescription: Frontend Taste: designs pages').length === 1);
  assert.deepEqual(frontmatterProblems('name: x\ndescription: "Frontend Taste: designs pages"'), []);
});

test('every reference file is listed in SKILL.md', () => {
  const listed = readFileSync(join(skill, 'SKILL.md'), 'utf8').split('## Reference files')[1];
  for (const f of readdirSync(join(skill, 'references'))) assert.ok(listed.includes(`references/${f}`), `${f} is not in the reference list`);
});

test('the workflow sends the agent to Godly before it writes a direction, and names the two motion tools', () => {
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const workflow = text.slice(text.indexOf('## Workflow'));
  const godly = workflow.indexOf('](https://godly.design)');
  assert.ok(godly > 0 && godly < workflow.indexOf('### 5. Write the design plan'), 'Godly comes before the design plan');
  for (const must of ['GSAP', 'Unicorn Studio', 'references/motion-and-graphics.md', '--motion']) assert.ok(workflow.includes(must), must);
});

test('SKILL.md opens with the interview gate, before the workflow', () => {
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const gate = text.indexOf('## Hard rule: ask, wait, never fill in the answers');
  assert.ok(gate > 0, 'the gate section is missing from SKILL.md');
  assert.ok(gate < text.indexOf('## Workflow'), 'the gate must come before the workflow');
  for (const must of ['design-brief.json', 'route-skills.mjs', '--check', 'pick for me']) assert.ok(text.slice(gate, text.indexOf('## Workflow')).includes(must), must);
});
