#!/usr/bin/env node
// doctor.mjs: find old copies of this skill left over from before the rename (frontend-design, until
// 2026-12-24) and, with --clean, remove them. Dependency-free; Node 18 or later.
//
// Usage:
//   node doctor.mjs [--clean] [--dir <skills folder>]... [--home <folder>] [--json]
//
// It looks in the usual skills folders: .claude/skills and .agents/skills in the current folder and in the
// home folder, plus any --dir given. A folder called frontend-design can now hold Anthropic's own
// frontend-design skill, which belongs there and is never touched. An old copy of this skill is told apart by
// its own scripts (route-skills.mjs, slop-scan.mjs) or its own description. --clean removes only those old
// copies (or the link that points at one), and prints each path it removed.
//
// Exit codes: 0 nothing stale (or everything stale removed); 5 old copies found and left in place.

import { existsSync, lstatSync, readFileSync, realpathSync, rmSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function parseArgs(argv) {
  const o = { clean: false, json: false, dirs: [], home: homedir() };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--clean') o.clean = true;
    else if (a === '--json') o.json = true;
    else if (a === '--dir') o.dirs.push(resolve(argv[++i]));
    else if (a === '--home') o.home = resolve(argv[++i]);
    else if (a === '-h' || a === '--help') o.help = true;
  }
  return o;
}

export function skillFolders({ cwd = process.cwd(), home = homedir(), dirs = [] } = {}) {
  const all = [join(cwd, '.claude', 'skills'), join(cwd, '.agents', 'skills'), join(home, '.claude', 'skills'), join(home, '.agents', 'skills'), ...dirs];
  return [...new Set(all.map((d) => resolve(d)))];
}

// What a folder called frontend-design holds: this skill's old copy, Anthropic's skill, or something else.
export function classify(folder) {
  const real = (() => { try { return realpathSync(folder); } catch { return null; } })();
  if (!real) return { kind: 'broken-link' };
  const skillMd = join(real, 'SKILL.md');
  const text = existsSync(skillMd) ? readFileSync(skillMd, 'utf8') : '';
  const ownScripts = ['route-skills.mjs', 'slop-scan.mjs', 'render.mjs'].some((f) => existsSync(join(real, 'scripts', f)));
  const ownWords = /Map my design|senior-designer standard|render-and-critique loop/.test(text);
  if (ownScripts || ownWords) return { kind: 'old-frontend-taste' };
  if (/^name:\s*frontend-design\s*$/m.test(text)) return { kind: 'anthropic' };
  return { kind: 'unknown' };
}

export function diagnose(opts = {}) {
  const found = [];
  for (const dir of skillFolders(opts)) {
    for (const name of ['frontend-design', 'frontend-taste']) {
      const path = join(dir, name);
      let st;
      try { st = lstatSync(path); } catch { continue; }
      const link = st.isSymbolicLink();
      const kind = name === 'frontend-taste' ? 'frontend-taste' : classify(path).kind;
      found.push({ path, name, link, kind });
    }
  }
  return found;
}

function main() {
  const o = parseArgs(process.argv.slice(2));
  if (o.help) {
    console.log('Usage: node doctor.mjs [--clean] [--dir <skills folder>]... [--home <folder>] [--json]');
    return;
  }
  const found = diagnose({ home: o.home, dirs: o.dirs });
  const stale = found.filter((f) => f.kind === 'old-frontend-taste' || (f.kind === 'broken-link' && f.name === 'frontend-design'));
  const removed = [];
  if (o.clean) {
    for (const f of stale) {
      // A link is removed, never the folder it points to: that folder is reported on its own if it is stale.
      if (f.link) unlinkSync(f.path); else rmSync(f.path, { recursive: true, force: true });
      removed.push(f.path);
    }
  }
  if (o.json) {
    console.log(JSON.stringify({ found, stale: stale.map((f) => f.path), removed }, null, 2));
  } else {
    const label = { 'frontend-taste': 'Frontend Taste (current name)', anthropic: "Anthropic's frontend-design (keep it)", 'old-frontend-taste': 'OLD copy of Frontend Taste, from before the rename', 'broken-link': 'a link to a folder that no longer exists', unknown: 'a frontend-design skill this check does not recognise (left alone)' };
    if (!found.length) console.log('No frontend-design or frontend-taste skill folders found in the usual places.');
    for (const f of found) console.log(`${f.path}${f.link ? ' (link)' : ''}: ${label[f.kind]}`);
    if (stale.length && !o.clean) console.log(`\n${stale.length} old copy or copies found. Run again with --clean to remove them, then install Frontend Taste and Anthropic's frontend-design as the README says.`);
    if (removed.length) console.log(`\nRemoved: ${removed.join(', ')}`);
    if (!found.some((f) => f.kind === 'frontend-taste')) console.log('\nFrontend Taste itself was not found here. Install it with the command in the README.');
    console.log('\nclaude.ai keeps its skills online: check Settings, under Skills, for an old frontend-design upload by hand.');
  }
  process.exit(stale.length && !o.clean ? 5 : 0);
}

const startedDirectly = () => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (process.argv[1] && startedDirectly()) main();
