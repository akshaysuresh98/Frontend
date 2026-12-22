#!/usr/bin/env node
// route-skills.mjs: turn the "Map my design" interview answers into a skill pick, install steps and a
// ready-to-run design prompt. Dependency-free; Node 18 or later.
//
// Usage:
//   node route-skills.mjs <design-brief.json> [--host claude-code|claude-ai|codex] [--global]
//                         [--add id,id] [--prompt-out design-prompt.md] [--json]
//
// The output also lists every other installable skill in the library with one line on what it does, so the
// person can add any of them; --add with their ids puts the chosen ones in the install list with their steps.
//
// The brief is the JSON the interview writes (see references/design-interview.md for every field).
//
// Hard gate: it refuses to pick skills or draft a prompt until every required question has a real answer
// from the person. Each required field must be marked in the brief's "sources" object as "user" (they
// said it), "confirmed" (found in the project or a URL, and they confirmed it), or "pick-for-me" (they
// asked the agent to choose). A value the agent filled in on its own does not count. Missing answers end
// the run with exit code 4 and the exact questions still to ask. --check lists them without routing.
// Output: the owner's always-installed core set (catalog "core": true, listed for every brief whatever the
// answers), then up to three more repositories picked from the answers, each with the reason it was picked and the
// exact install steps for the host; repositories to read for patterns only (never installed); and a design
// prompt drafted from the answers. It never installs anything itself: the agent shows the steps, asks the
// person, and runs them only after a yes.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const catalog = JSON.parse(readFileSync(join(here, 'skill-catalog.json'), 'utf8'));

// Every question the interview must ask, in order. A test checks this list against
// references/design-interview.md, so the two cannot drift apart.
export const REQUIRED_QUESTIONS = [
  { field: 'deliverable', round: 1, question: 'What are we making: a landing page, a SaaS or product site, a portfolio, a web app screen, a dashboard, a component, a poster or social graphic, a redesign, or something else?' },
  { field: 'subject', round: 1, question: 'What is it about, in a sentence?' },
  { field: 'audience', round: 1, question: 'Who is it for, and what do they already know?' },
  { field: 'primaryAction', round: 1, question: 'What is the one thing a visitor should do?' },
  { field: 'proof', round: 1, question: 'What proof exists today (customers, numbers, quotes, shipped work)? "None yet" is a fine answer.' },
  { field: 'mood', round: 2, question: 'Three words for how it should feel, or sites and things whose feel you like?' },
  { field: 'brand', round: 2, question: 'Is anything already fixed: a logo, colors, a typeface, a design system?' },
  { field: 'theme', round: 2, question: 'Light, dark, both, or pick for me?' },
  { field: 'boldness', round: 2, question: 'How bold: quiet and precise, balanced, or bold and memorable?' },
  { field: 'stack', round: 3, question: 'What is it built with (HTML and CSS, React or Next.js, Vue, Svelte, Astro, a site builder), or pick for me?' },
  { field: 'motion', round: 3, question: 'How much motion: none, subtle, rich, or a scroll story?' },
  { field: 'threeD', round: 3, question: 'Should there be 3D on the page: no, maybe, or yes?' },
  { field: 'staticAssets', round: 3, question: 'Do you also need static pieces: a poster, social graphics, or a sharing image?' },
  { field: 'needs', round: 3, question: 'Anything else it must handle: forms, dialogs, data tables, a diagram, illustration, live prototypes to compare, shadcn components? "Nothing else" is a fine answer.' },
];
export const ANSWER_SOURCES = new Set(['user', 'confirmed', 'pick-for-me']);

// Which required questions still lack a real answer from the person.
export function unanswered(brief) {
  const sources = (brief && typeof brief.sources === 'object' && brief.sources) || {};
  return REQUIRED_QUESTIONS.filter(({ field }) => {
    const src = String(sources[field] || '').toLowerCase();
    if (!ANSWER_SOURCES.has(src)) return true;
    if (src === 'pick-for-me') return false;
    return !(field in brief) || brief[field] === null || brief[field] === undefined;
  });
}

const MAX_INSTALLS = 3;
const PICK_THRESHOLD = 5;
const WEB = new Set(['landing-page', 'saas-site', 'portfolio', 'web-app', 'dashboard', 'component', 'other']);
const REACT = new Set(['react', 'next']);
const OTHER_FRAMEWORKS = new Set(['vue', 'nuxt', 'svelte', 'astro']);

const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => String(x).toLowerCase().trim()).filter(Boolean);
const has = (brief, need) => list(brief.needs).includes(need);

export function normalize(raw) {
  const b = { ...raw };
  for (const [k, v] of Object.entries((raw && raw.sources) || {})) if (String(v).toLowerCase() === 'pick-for-me' && !['needs', 'mood'].includes(k)) b[k] = undefined;
  b.deliverable = String(raw.deliverable || 'other').toLowerCase();
  b.stack = String(raw.stack || 'unsure').toLowerCase();
  b.motion = String(raw.motion || 'unsure').toLowerCase();
  b.threeD = String(raw.threeD || 'no').toLowerCase();
  b.boldness = String(raw.boldness || 'unsure').toLowerCase();
  b.host = String(raw.host || 'claude-code').toLowerCase();
  b.isRedesign = Boolean(raw.isRedesign) || b.deliverable === 'redesign';
  b.staticAssets = Boolean(raw.staticAssets);
  b.references = list(raw.references);
  b.mood = list(raw.mood);
  b.needs = list(raw.needs);
  return b;
}

// Each rule adds weight and a reason in plain words. The highest-scoring installable repositories win.
export function score(brief) {
  const b = normalize(brief);
  const out = new Map();
  const add = (id, weight, reason, skills = []) => {
    if (weight <= 0) return;
    const e = out.get(id) || { id, score: 0, reasons: [], skills: new Set() };
    e.score += weight; e.reasons.push(reason); skills.forEach((s) => e.skills.add(s));
    out.set(id, e);
  };
  const fw = REACT.has(b.stack) ? 'gsap-react' : OTHER_FRAMEWORKS.has(b.stack) ? 'gsap-frameworks' : null;

  // Static art.
  if (['poster', 'social-graphics'].includes(b.deliverable)) add('canvas-design', 10, 'the deliverable is a static art piece', ['canvas-design']);
  if (b.staticAssets) add('canvas-design', 6, 'the brief needs posters, sharing images or social graphics', ['canvas-design']);

  // Motion.
  if (b.motion === 'scroll-story') add('gsap-skills', 10, 'the page tells its story through scroll', ['gsap-core', 'gsap-scrolltrigger', 'gsap-timeline', fw].filter(Boolean));
  if (b.motion === 'rich') add('gsap-skills', 7, 'the page needs sequenced animation beyond what CSS handles well', ['gsap-core', 'gsap-timeline', fw].filter(Boolean));
  if (['rich', 'scroll-story'].includes(b.motion)) add('emil-skills', 4, 'rich motion needs a strict bar for timing and feel', ['emil-design-eng', 'review-animations']);
  if (b.motion === 'subtle' && ['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('emil-skills', 2, 'interface motion should feel instant and purposeful', ['emil-design-eng']);

  // Product feel and prototypes.
  if (['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('emil-skills', 5, 'the work is an interface people operate, so feel and states matter most', ['emil-design-eng', 'break-ui']);
  if (has(b, 'prototype-variants')) add('emil-skills', 8, 'the brief asks to compare live prototypes', ['emil-design-eng', 'prototype']);

  // 3D.
  if (b.threeD === 'yes') add('threejs-skills', 10, 'a real-time 3D object is part of the idea', ['threejs-fundamentals', 'threejs-materials', 'threejs-lighting', 'threejs-performance', REACT.has(b.stack) ? 'threejs-react-three-fiber' : 'threejs-interaction']);
  if (b.threeD === 'maybe') add('threejs-skills', 4, 'a 3D element is being considered', ['threejs-fundamentals', 'threejs-performance']);

  // Redesigns and review.
  if (b.isRedesign) {
    add('unslop', 7, 'an existing screen must lose its generic look but keep its meaning');
    add('impeccable', 6, 'a redesign benefits from a strict distinctiveness and polish review');
    add('hallmark', 3, 'redesign review gates');
  }
  if (b.boldness === 'bold' && WEB.has(b.deliverable)) {
    add('impeccable', 2, 'a bold direction needs a second opinion on distinctiveness');
    add('frontend-design-anthropic', 3, 'a bold direction needs a second opinion on distinctiveness', ['frontend-design']);
  }

  // Direction inputs and special content.
  if (has(b, 'mood-images') || b.references.length >= 2) add('taste-skill', 6, 'the direction starts from mood images or a set of references');
  if (has(b, 'diagram')) add('diagram-design', 9, 'the page needs a diagram that explains a system or flow');
  if (!b.mood.length && !b.brand && !b.references.length && WEB.has(b.deliverable)) add('ui-ux-pro-max', 3, 'there is no brand, mood or reference yet, so a structured starting point helps');
  if (has(b, 'components-shadcn') && REACT.has(b.stack)) add('21st-dev', 5, 'the project uses React and shadcn components (needs a 21st.dev account)');

  return [...out.values()].map((e) => ({ ...e, skills: [...e.skills] })).sort((a, z) => z.score - a.score || a.id.localeCompare(z.id));
}

// Repositories to read for patterns only. Never installed.
export function readOnly(brief) {
  const b = normalize(brief);
  const ids = new Set();
  if (has(b, 'forms')) ids.add('govuk-frontend');
  if (has(b, 'dialogs')) { ids.add('primer-react'); if (REACT.has(b.stack)) ids.add('radix-primitives'); }
  if (['web-app', 'component'].includes(b.deliverable) && REACT.has(b.stack)) { ids.add('react-spectrum'); ids.add('radix-primitives'); }
  if (b.deliverable === 'dashboard' || has(b, 'data-tables')) { ids.add('carbon'); ids.add('primer-react'); }
  if (has(b, 'illustration')) ids.add('hairline');
  if (has(b, 'design-system')) { ids.add('astryx'); ids.add('awesome-design-systems'); }
  if (WEB.has(b.deliverable) && b.deliverable !== 'portfolio') ids.add('vercel-guidelines');
  return [...ids].map((id) => catalog.entries.find((e) => e.id === id)).filter(Boolean);
}

export function installSteps(entry, skills, host = 'claude-code', global = false) {
  const g = global ? ' -g' : '';
  const url = `https://github.com/${entry.repo}`;
  // Components install into the project (not the agent) with the shadcn CLI, the same on every host.
  if (entry.kind === 'component') {
    const author = entry.url.split('@').pop();
    return [
      '# The person sets their own 21st.dev API key in their terminal first (never paste it into chat): export API_KEY_21ST=...',
      ...(host === 'claude-ai' ? ['# In claude.ai these cannot run from the chat; the person runs them in their project folder.'] : []),
      ...entry.components.map((c) => `npx shadcn@latest add "https://21st.dev/r/${author}/${c}?api_key=$API_KEY_21ST"`),
    ];
  }
  if (host === 'claude-code' && Array.isArray(entry.claudeCode)) return entry.claudeCode.map((c) => (global ? c : `${c}${/plugin install/.test(c) ? ' --scope project' : ''}`));
  if (host === 'claude-ai') {
    const folders = skills.length ? skills.map((s) => `${entry.skillsPath}/${s}`).join(', ') : 'the skill folder named in its README';
    return [
      `Download ${url} as a ZIP (Code, then Download ZIP) and unzip it.`,
      `Zip each skill folder on its own (${folders}), with its SKILL.md at the top of the ZIP.`,
      'In claude.ai, open Settings, find Skills (under Capabilities on most plans), and upload each ZIP. Custom skills need a plan with code execution turned on.',
    ];
  }
  if (host === 'codex') {
    const copies = skills.length ? skills.map((s) => `cp -R /tmp/${entry.id}/${entry.skillsPath}/${s} ~/.agents/skills/`) : [`# copy the skill folder named in the repository README into ~/.agents/skills/`];
    return [`git clone --depth 1 ${url} /tmp/${entry.id}`, 'mkdir -p ~/.agents/skills', ...copies];
  }
  // Claude Code: the skills CLI, one skill per command so a missing name fails loudly.
  if (!skills.length) return [`npx skills add ${entry.repo} -a claude-code${g}`, '# the CLI lists the skills in the repository; pick the one this brief needs'];
  return skills.map((s) => `npx skills add ${entry.repo} --skill ${s} -a claude-code${g}`);
}

const describe = (entry, r, h, global) => ({
  ...r, name: entry.name, repo: entry.repo || entry.url, license: entry.license, audited: entry.audited,
  kind: entry.kind || null, core: Boolean(entry.core), needsAccount: Boolean(entry.needsAccount), requires: entry.requires || null, apply: entry.apply || null,
  steps: installSteps(entry, r.skills, h, global),
});

export function pick(brief, { host, global = false, add = [] } = {}) {
  const b = normalize(brief);
  const h = host || b.host;
  const ranked = score(b);
  // The owner's core set goes in for every brief, whatever the answers. Each carries when to apply it.
  const core = catalog.entries.filter((e) => e.core && e.installable).map((entry) => {
    const r = ranked.find((x) => x.id === entry.id);
    return describe(entry, { id: entry.id, score: r ? r.score : 0, reasons: ['in your always-installed core set', ...(r ? r.reasons : [])], skills: entry.skills || [] }, h, global);
  });
  // Then up to MAX_INSTALLS more, chosen from the answers.
  const installs = [...core];
  let picked = 0;
  for (const r of ranked) {
    if (picked >= MAX_INSTALLS || r.score < PICK_THRESHOLD) break;
    const entry = catalog.entries.find((e) => e.id === r.id);
    if (!entry || !entry.installable || entry.core) continue;
    installs.push(describe(entry, r, h, global));
    picked++;
  }
  // Skills the person chose to add from the list of other available skills.
  const unknownAdds = [];
  for (const id of add.map((x) => String(x).trim()).filter(Boolean)) {
    const entry = catalog.entries.find((e) => e.id === id);
    if (!entry || !entry.installable) { unknownAdds.push(id); continue; }
    if (installs.some((i) => i.id === id)) continue;
    installs.push({ ...describe(entry, { id, score: 0, reasons: ['you chose to add it'], skills: entry.skills || [] }, h, global), chosen: true });
  }
  // Every other installable skill, with what it does, so the person can choose more.
  const others = catalog.entries.filter((e) => e.installable && !installs.some((i) => i.id === e.id))
    .map((e) => ({ id: e.id, name: e.name, repo: e.repo || e.url, license: e.license, for: e.for, needsAccount: Boolean(e.needsAccount), steps: installSteps(e, e.skills || [], h, global) }));
  const considered = ranked.filter((r) => !installs.some((i) => i.id === r.id)).map((r) => ({ id: r.id, score: r.score, reasons: r.reasons }));
  const coreReferences = catalog.entries.filter((e) => e.coreReference).map((e) => ({ id: e.id, name: e.name, url: e.url, for: e.for, apply: e.apply, requires: e.requires }));
  return { host: h, installs, others, unknownAdds, coreReferences, readOnly: readOnly(b).filter((e) => !e.core), considered, unresolved: catalog.unresolved || [], houseStyle: b.deliverable === 'saas-site' };
}

export function draftPrompt(brief, result) {
  const b = normalize(brief);
  const line = (label, v) => (v && String(v).trim() ? `- ${label}: ${String(v).trim()}` : null);
  const unknown = (v) => (v && String(v).trim() && !/^(unsure|not sure|unknown)$/i.test(String(v).trim()) ? v : 'not decided; propose one and say why');
  const coreLines = result.installs.filter((i) => i.core).map((i) => `- ${i.name}, from ${i.repo}: installed for every brief. ${i.apply ? `Apply it here only if it fits: ${i.apply}.` : ''}`.trim());
  const picked = result.installs.filter((i) => !i.core && !i.chosen);
  const chosen = result.installs.filter((i) => i.chosen);
  const skills = picked.length
    ? picked.map((i) => `- ${i.name}, from ${i.repo}: ${i.reasons[0]}. Audit it and write its method before planning.`)
    : ['- None beyond the core set. This brief is covered by the frontend-design skill and the core set.'];
  const reads = result.readOnly.map((r) => `- ${r.name}, from ${r.repo}: ${r.for}. Read for patterns only.`);
  return [
    '# Design prompt',
    '',
    'Use the frontend-design skill for this work, from step 1. The answers below come from the Map my design interview; treat them as the brief.',
    '',
    '## The brief',
    line('Deliverable', b.deliverable + (b.isRedesign ? ' (redesign of an existing page; keep its content and behavior)' : '')),
    line('Subject', b.subject),
    line('Audience', b.audience),
    line('The one action people should take', b.primaryAction),
    line('Proof that exists', b.proof || 'none supplied; do not invent any'),
    line('Existing site or project', b.url),
    '',
    '## Look and feel',
    line('Mood', b.mood.join(', ') || unknown('')),
    line('References they like', b.references.join(', ')),
    line('Brand that is fixed', b.brand),
    line('Theme', unknown(b.theme)),
    line('How bold', unknown(b.boldness)),
    result.houseStyle ? '- Category: tech or SaaS product site, so plan within references/saas-tech-style.md unless the brief says otherwise.' : null,
    '',
    '## Build',
    line('Stack', unknown(b.stack)),
    line('Motion', unknown(b.motion)),
    line('3D', b.threeD),
    line('Static assets needed', b.staticAssets ? 'yes (posters, sharing images or social graphics)' : null),
    line('Must also handle', b.needs.join(', ')),
    line('Languages and accessibility needs', b.languages),
    line('Constraints', b.constraints),
    line('Deadline', b.deadline),
    '',
    '## Core set (always installed; the frontend-design skill stays in charge of the process)',
    ...coreLines,
    ...(result.coreReferences || []).map((r) => `- ${r.name}, ${r.url}: always studied, never installed or copied. ${r.apply}.`),
    '',
    '## Specialist skills picked for this brief (learn first, step 3)',
    ...skills,
    ...(chosen.length ? ['', '## Skills the person chose to add', ...chosen.map((i) => `- ${i.name}, from ${i.repo}: ${i.for || 'added by the person'}. Audit it before using it.`)] : []),
    ...(reads.length ? ['', '## Read for patterns, do not install', ...reads] : []),
    '',
    '## How to work',
    '- Follow the ten steps of the frontend-design skill: write the plan with three directions, build the first screen alone, render at 1440, 768 and 390 px, score it, and fix it before building the rest.',
    '- Never invent customers, numbers, logos, quotes or features. Label sample data on the page.',
    '- Hand off with the direction, tokens, the specialist skills used and their repositories, the last rubric scores, and anything not visually checked.',
    '',
  ].filter((l) => l !== null).join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  if (args.includes('-h') || args.includes('--help') || !args[0] || args[0].startsWith('--')) {
    console.log('Usage: node route-skills.mjs <design-brief.json> [--check] [--host claude-code|claude-ai|codex] [--global] [--prompt-out design-prompt.md] [--json]');
    process.exit(args.includes('-h') || args.includes('--help') ? 0 : 1);
  }
  let brief;
  try { brief = JSON.parse(readFileSync(args[0], 'utf8')); } catch (e) { console.error(`route-skills: cannot read ${args[0]}: ${e.message}`); process.exit(1); }
  const missing = unanswered(brief);
  if (missing.length || args.includes('--check')) {
    if (args.includes('--json')) console.log(JSON.stringify({ complete: !missing.length, unanswered: missing }, null, 2));
    else if (!missing.length) console.log('All required questions are answered. Run again without --check to pick skills.');
    else {
      console.log(`STOP. ${missing.length} required question(s) have no answer from the person yet. Ask them now, in this order, and wait for the replies.`);
      console.log('Do not answer them yourself. Record each reply in the brief, and mark it in "sources" as "user", "confirmed", or "pick-for-me".\n');
      for (const q of missing) console.log(`  Round ${q.round}, ${q.field}: ${q.question}`);
    }
    process.exit(missing.length ? 4 : 0);
  }
  const result = pick(brief, { host: opt('--host'), global: args.includes('--global'), add: (opt('--add') || '').split(',') });
  const prompt = draftPrompt(brief, result);
  if (opt('--prompt-out')) writeFileSync(opt('--prompt-out'), prompt);
  if (args.includes('--json')) { console.log(JSON.stringify({ ...result, prompt }, null, 2)); return; }

  const nCore = result.installs.filter((i) => i.core).length;
  const nChosen = result.installs.filter((i) => i.chosen).length;
  console.log(`Skills to install for ${result.host}: ${nCore} in your core set, ${result.installs.length - nCore - nChosen} picked for this brief${nChosen ? `, ${nChosen} you added` : ''}. Ask once for the whole list before running anything.`);
  for (const i of result.installs) {
    console.log(`\n  ${i.core ? '[core] ' : i.chosen ? '[added] ' : ''}${i.name}  [${i.repo}, ${i.license}, ${i.audited}]`);
    console.log(`  why: ${i.reasons.join('; ')}`);
    if (i.apply) console.log(`  apply when: ${i.apply}`);
    if (i.requires) console.log(`  needs: ${i.requires}`);
    if (i.needsAccount) console.log('  note: needs an account with its service; the person signs in themselves');
    for (const s of i.steps) console.log(`    ${s}`);
  }
  if (result.unknownAdds.length) console.log(`\nCould not add (not an installable skill in the library): ${result.unknownAdds.join(', ')}`);
  if (result.others.length) {
    console.log('\nOther skills you can add (show these, then rerun with --add id,id for any the person picks):');
    for (const o of result.others) console.log(`  ${o.id.padEnd(26)} ${o.for}${o.needsAccount ? ' (needs an account)' : ''}`);
  }
  for (const r of result.coreReferences) console.log(`\n  [core reference] ${r.name}  ${r.url}\n  apply when: ${r.apply}\n  needs: ${r.requires}`);
  if (result.readOnly.length) {
    console.log('\nRead for patterns only (not installable, never installed):');
    for (const r of result.readOnly) console.log(`  ${r.name}  https://github.com/${r.repo}  ${r.for}`);
  }
  for (const u of result.unresolved) console.log(`\nNot installed, no clear source: "${u.asked}" (${u.status}${u.candidates.length ? `; closest: ${u.candidates.join(', ')}` : ''}). Ask the person which project they mean.`);
  if (result.considered.length) console.log(`\nConsidered, not picked: ${result.considered.map((c) => `${c.id} (${c.score})`).join(', ')}`);
  console.log(opt('--prompt-out') ? `\nDesign prompt written to ${opt('--prompt-out')}.` : `\n${prompt}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
