// Run with: node --test tests/*.test.mjs
// Installers copy only skills/frontend-design, so everything the skill points to must live inside it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const skill = join(here, '..', 'skills', 'frontend-design');
const docs = [join(skill, 'SKILL.md'), ...readdirSync(join(skill, 'references')).map((f) => join(skill, 'references', f))];

test('every reference and script the skill names exists inside the skill folder', () => {
  const missing = [];
  for (const doc of docs) {
    for (const m of readFileSync(doc, 'utf8').matchAll(/\b((?:references|scripts)\/[a-z0-9-]+\.(?:md|mjs))\b/g)) {
      if (!existsSync(join(skill, m[1]))) missing.push(`${m[1]} (named in ${doc.split('/').pop()})`);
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
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(fm, 'SKILL.md starts with frontmatter');
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  const description = fm[1].match(/^description:\s*(.+)$/m)?.[1].trim();
  assert.equal(name, 'frontend-design', 'name matches the folder');
  assert.ok(description && description.length <= 1024, 'description is present and at most 1024 characters');
});

test('SKILL.md opens with the interview gate, before the workflow', () => {
  const text = readFileSync(join(skill, 'SKILL.md'), 'utf8');
  const gate = text.indexOf('## Hard rule: ask, wait, never fill in the answers');
  assert.ok(gate > 0, 'the gate section is missing from SKILL.md');
  assert.ok(gate < text.indexOf('## Workflow'), 'the gate must come before the workflow');
  for (const must of ['design-brief.json', 'route-skills.mjs', '--check', 'pick for me']) assert.ok(text.slice(gate, text.indexOf('## Workflow')).includes(must), must);
});
