#!/usr/bin/env node
// route-skills.mjs: turn the "Map my design" interview answers into a skill pick, install steps and a
// ready-to-run design prompt. Dependency-free; Node 18 or later.
//
// Usage:
//   node route-skills.mjs <design-brief.json> [--check] [--host claude-code|claude-ai|codex] [--global]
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
// asked the agent to choose). A value the agent filled in on its own does not count, and neither does an
// empty one, except where "none" is a real answer. Missing answers end the run with exit code 4 and the exact
// questions still to ask. --check lists them without routing. A value the router does not know (a typo, or
// free text where it expects one of a list) ends the run with exit code 1 instead of being ignored.
// Output: the owner's always-installed core set (catalog "core": true, listed for every brief whatever the
// answers), then up to three more repositories picked from the answers, each with the reason it was picked and the
// exact install steps for the host; the pages the owner always studies and the tools the owner chose;
// repositories to read for patterns only (never installed); and a design prompt drafted from the answers. It
// never installs or connects anything itself: the agent shows the steps, asks the person, and runs them only
// after a yes.

import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const catalog = JSON.parse(readFileSync(join(here, 'skill-catalog.json'), 'utf8'));

// Every question the interview must ask, in order. A test checks this list against
// references/design-interview.md, so the two cannot drift apart.
export const REQUIRED_QUESTIONS = [
  { field: 'deliverable', round: 1, question: 'What are we making: a landing page, a SaaS or product site, a portfolio, a web app screen, a dashboard, a component, a poster or social graphic, a redesign (of which of these?), or something else?' },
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
  { field: 'needs', round: 3, question: 'Anything else it must handle: forms, dialogs, data tables, a diagram, illustration, an interactive graphic (a visual effect that reacts to the cursor or scroll: light, glass, liquid, depth), a live demo of the product itself that people can click, live prototypes to compare, shadcn components, screens for an AI product (chat, agent runs), a video, a Lottie animation, an animated GIF, or a drawn 2D canvas? "Nothing else" is a fine answer.' },
];
export const ANSWER_SOURCES = new Set(['user', 'confirmed', 'pick-for-me']);

// "None" is a real answer to these, so they may be empty. Anywhere else an empty value is not an answer.
const MAY_BE_EMPTY = new Set(['proof', 'brand', 'mood', 'needs']);
const isBlank = (v) => (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
const sourceOf = (brief, field) => String((brief && brief.sources && brief.sources[field]) || '').toLowerCase();

// Which required questions still lack a real answer from the person.
export function unanswered(brief) {
  return REQUIRED_QUESTIONS.filter(({ field }) => {
    const src = sourceOf(brief, field);
    if (!ANSWER_SOURCES.has(src)) return true;
    if (src === 'pick-for-me') return false;
    const value = brief[field];
    return value === null || value === undefined || (isBlank(value) && !MAY_BE_EMPTY.has(field));
  });
}

// Every value the router understands. A test compares this list with references/design-interview.md.
export const VALUES = {
  deliverable: ['landing-page', 'saas-site', 'portfolio', 'web-app', 'dashboard', 'component', 'poster', 'social-graphics', 'redesign', 'other'],
  theme: ['light', 'dark', 'both', 'unsure'],
  boldness: ['quiet', 'balanced', 'bold', 'unsure'],
  stack: ['html', 'react', 'next', 'vue', 'nuxt', 'svelte', 'astro', 'other', 'unsure'],
  motion: ['none', 'subtle', 'rich', 'scroll-story', 'unsure'],
  threeD: ['no', 'maybe', 'yes'],
  needs: ['forms', 'dialogs', 'data-tables', 'diagram', 'illustration', 'interactive-graphics', 'product-demo', 'mood-images', 'prototype-variants', 'components-shadcn', 'design-system', 'ai-product-ui', 'video', 'lottie', 'gif', 'canvas-graphics'],
  host: ['claude-code', 'claude-ai', 'codex'],
};

// Values that would otherwise be skipped without a word, such as "motion": "scrolly".
export function unknownValues(brief) {
  return Object.entries(VALUES).flatMap(([field, allowed]) => list(field === 'needs' ? needsOf(brief) : brief[field]).filter((v) => !allowed.includes(v)).map((value) => ({ field, value, allowed })));
}

// The skills installer, at the version these install commands were tested with. Never @latest.
export const SKILLS_CLI = 'skills@1.12.2';
const MAX_INSTALLS = 3;
const PICK_THRESHOLD = 5;
const WEB = new Set(['landing-page', 'saas-site', 'portfolio', 'web-app', 'dashboard', 'component', 'other']);
const REACT = new Set(['react', 'next']);
const OTHER_FRAMEWORKS = new Set(['vue', 'nuxt', 'svelte', 'astro']);

const items = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => String(x).trim()).filter(Boolean);
const list = (v) => items(v).map((x) => x.toLowerCase());
// People answer "none" in words. Read it as empty, so it is never taken for a brand, a proof or a need.
const isNone = (v) => typeof v === 'string' && /^(?:none|nothing|no|n\/a)(?: yet)?\.?$/i.test(v.trim());
const isYes = (v) => Boolean(v) && !isNone(v) && !/^false$/i.test(String(v).trim());
const needsOf = (brief) => list(brief.needs).filter((n) => !isNone(n));
const has = (brief, need) => list(brief.needs).includes(need);
const pickedForThem = (brief, field) => sourceOf(brief, field) === 'pick-for-me';

export function normalize(raw) {
  const b = { ...raw };
  // Proof and brand are facts about the person's world. "Pick for me" there means there is none yet, so
  // anything an agent wrote in is dropped. Every other choice it made for them is kept, and labelled in the prompt.
  for (const field of ['proof', 'brand']) if (pickedForThem(raw, field) || isNone(raw[field])) b[field] = undefined;
  b.deliverable = String(raw.deliverable || 'other').toLowerCase();
  b.stack = String(raw.stack || 'unsure').toLowerCase();
  b.motion = String(raw.motion || 'unsure').toLowerCase();
  b.threeD = String(raw.threeD || 'no').toLowerCase();
  b.boldness = String(raw.boldness || 'unsure').toLowerCase();
  b.host = String(raw.host || 'claude-code').toLowerCase();
  b.isRedesign = isYes(raw.isRedesign) || b.deliverable === 'redesign';
  b.staticAssets = isYes(raw.staticAssets);
  b.references = items(raw.references); // addresses can depend on upper and lower case
  b.mood = items(raw.mood);
  b.needs = needsOf(raw);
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

  // Static art.
  if (['poster', 'social-graphics'].includes(b.deliverable)) add('canvas-design', 10, 'the deliverable is a static art piece', ['canvas-design']);
  if (b.staticAssets) add('canvas-design', 6, 'the brief needs posters, sharing images or social graphics', ['canvas-design']);

  // Motion.
  if (b.motion === 'scroll-story') add('gsap-skills', 10, 'the page tells its story through scroll');
  if (b.motion === 'rich') add('gsap-skills', 7, 'the page needs sequenced animation beyond what CSS handles well');
  if (['rich', 'scroll-story'].includes(b.motion)) add('emil-skills', 6, 'rich motion needs a strict bar for timing, order and feel', ['emil-design-eng', 'animate', 'choreograph', 'review-animations']);
  if (has(b, 'product-demo')) add('emil-skills', 4, 'a live demo of the product must feel like the real interface', ['animate', 'gestures']);
  if (b.motion === 'subtle' && ['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('emil-skills', 2, 'interface motion should feel instant and purposeful', ['emil-design-eng']);

  // Product feel and prototypes.
  if (['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('emil-skills', 5, 'the work is an interface people operate, so feel and states matter most', ['emil-design-eng']);
  if (has(b, 'prototype-variants')) add('emil-skills', 8, 'the brief asks to compare live prototypes', ['emil-design-eng', 'prototype']);

  // Interactive graphics.
  if (has(b, 'interactive-graphics')) add('unicorn-studio', 10, 'the brief asks for an interactive graphic');

  // 3D.
  if (b.threeD === 'yes') add('threejs-skills', 10, 'a real-time 3D object is part of the idea', ['threejs-fundamentals', 'threejs-materials', 'threejs-lighting', 'threejs-performance', REACT.has(b.stack) ? 'threejs-react-three-fiber' : 'threejs-interaction']);
  if (b.threeD === 'maybe') add('threejs-skills', 4, 'a 3D element is being considered', ['threejs-fundamentals', 'threejs-performance']);

  // Redesigns and review.
  if (b.isRedesign) {
    add('unslop', 7, 'an existing screen must lose its generic look but keep its meaning');
    add('impeccable', 6, 'a redesign benefits from a strict distinctiveness and polish review');
    add('hallmark', 3, 'redesign review gates');
  }
  if (b.boldness === 'bold' && WEB.has(b.deliverable)) add('impeccable', 2, 'a bold direction needs a second opinion on distinctiveness');

  // Direction inputs and special content.
  if (has(b, 'mood-images') || b.references.length >= 2) add('taste-skill', 6, 'the direction starts from mood images or a set of references');
  if (has(b, 'diagram')) add('diagram-design', 9, 'the page needs a diagram that explains a system or flow');
  if (!b.mood.length && !b.brand && !b.references.length && WEB.has(b.deliverable)) add('ui-ux-pro-max', 3, 'there is no brand, mood or reference yet, so a structured starting point helps');
  if (has(b, 'components-shadcn') && REACT.has(b.stack)) add('21st-dev', 5, 'the project uses React and shadcn components (needs a 21st.dev account)');

  // Operational screens, AI products and direction for a new product.
  if (b.deliverable === 'dashboard') add('no-slop-ui', 7, 'a dashboard needs readable hierarchy, real states and restraint');
  if (b.deliverable === 'web-app' && (has(b, 'data-tables') || has(b, 'forms'))) add('no-slop-ui', 6, 'an app screen with tables or forms needs operational clarity');
  if (has(b, 'ai-product-ui')) add('affectui', REACT.has(b.stack) ? 9 : 3, REACT.has(b.stack) ? 'the product has AI screens (chat, agent runs, approvals) and the stack is React' : 'the product has AI screens, but affectUI is React only');
  if (!b.brand && !has(b, 'design-system') && ['landing-page', 'saas-site', 'portfolio'].includes(b.deliverable) && !b.isRedesign) add('no-slop-design', 6, 'a new product with no fixed brand needs a deliberate direction before any pixels');
  if (has(b, 'mood-images')) add('taste-skill', 1, 'Taste Skill works straight from mood images');
  if (b.isRedesign) add('design-anti-slop', 4, 'it audits generated pages layer by layer');

  // Interface motion, video and drawn graphics.
  if (['subtle', 'rich'].includes(b.motion) && ['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('transitions-dev', 6, 'interface states need quick, consistent transitions on one token scale', ['transitions-dev', 'transitions-polish']);
  if (['rich', 'scroll-story'].includes(b.motion) && WEB.has(b.deliverable) && !['web-app', 'component', 'dashboard'].includes(b.deliverable)) add('transitions-dev', 5, 'a motion-led page still needs quick, consistent transitions for its controls and states', ['transitions-dev', 'transitions-polish']);
  if (has(b, 'product-demo')) add('transitions-dev', 3, 'a live product demo changes state (ticks, counts, swaps) on every click', ['transitions-dev']);
  if (has(b, 'design-system')) add('transitions-dev', 3, 'a design system needs motion for every component state', ['transitions-ds']);
  if (has(b, 'video')) add('cinetic', 8, 'the brief asks for a video: Cinetic directs, animates and reviews films', ['cinetic-studio', 'cinetic']);
  if (has(b, 'canvas-graphics')) add('two-js', 8, 'the page needs a drawn, animated 2D graphic', ['two-js']);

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

// GSAP has one adapter skill per kind of stack. Install only the one this project can use.
const ADAPTERS = { 'gsap-react': REACT, 'gsap-frameworks': OTHER_FRAMEWORKS };
const skillsFor = (entry, b) => entry.skills.filter((s) => !ADAPTERS[s] || ADAPTERS[s].has(b.stack));
const folderOf = (entry, skill) => (entry.folders && entry.folders[skill]) || skill;

// Where a skill's folder sits in its repository. A skill can sit at the top of the repository itself.
export const pathOf = (entry, skill) => (entry.skillsPath === '.' ? '.' : `${entry.skillsPath}/${folderOf(entry, skill)}`);

// Every command installs the commit recorded in the catalog (pin), never whatever the repository holds today.
export function installSteps(entry, skills, host = 'claude-code', global = false) {
  const g = global ? ' -g' : '';
  const url = `https://github.com/${entry.repo}`;
  if (host === 'claude-ai') {
    const folders = skills.map((s) => (pathOf(entry, s) === '.' ? 'the top folder' : pathOf(entry, s))).join(', ');
    return [
      `Download ${url}/archive/${entry.pin}.zip (the checked commit) and unzip it.`,
      `Zip each skill folder on its own (${folders}): zip the folder itself, named after the skill, not the files inside it.`,
      'In claude.ai, open Settings, find Skills (under Capabilities on most plans), and upload each ZIP. Custom skills need a plan with code execution turned on.',
    ];
  }
  if (host === 'codex') {
    // A skill's folder must carry the skill's own name, so rename it on the way in where the two differ.
    const copies = skills.map((s) => (pathOf(entry, s) === '.'
      ? `rsync -a --exclude .git /tmp/${entry.id}/ ~/.agents/skills/${s}/`
      : `cp -R /tmp/${entry.id}/${pathOf(entry, s)} ~/.agents/skills/${folderOf(entry, s) === s ? '' : s}`));
    return [`git clone --filter=blob:none ${url} /tmp/${entry.id}`, `git -C /tmp/${entry.id} checkout --quiet ${entry.pin}`, 'mkdir -p ~/.agents/skills', ...copies];
  }
  // Claude Code: the skills CLI, one skill per command so a missing name fails loudly. Always name the skill:
  // without a name, an agent's run installs every skill in the repository.
  return skills.map((s) => `npx ${SKILLS_CLI} add ${entry.repo}#${entry.pin} --skill ${s} -a claude-code${g}`);
}

const describe = (entry, r, h, global) => ({
  ...r, name: entry.name, for: entry.for, repo: entry.repo, license: entry.license, audited: entry.audited,
  core: Boolean(entry.core), needsAccount: Boolean(entry.needsAccount), requires: entry.requires || null, apply: entry.apply || null, read: entry.read || null, pin: entry.pin,
  steps: installSteps(entry, r.skills, h, global),
});

export function pick(brief, { host, global = false, add = [] } = {}) {
  const b = normalize(brief);
  const h = String(host || b.host).toLowerCase();
  const ranked = score(b);
  // The owner's core set goes in for every brief, whatever the answers. Each carries when to apply it.
  const core = catalog.coreSet.map((id) => catalog.entries.find((e) => e.id === id)).filter((e) => e && e.core && e.installable).map((entry) => {
    const r = ranked.find((x) => x.id === entry.id);
    return describe(entry, { id: entry.id, score: r ? r.score : 0, reasons: ['in your always-installed core set', ...(r ? r.reasons : [])], skills: skillsFor(entry, b) }, h, global);
  });
  // Then up to MAX_INSTALLS more, chosen from the answers.
  const installs = [...core];
  let picked = 0;
  for (const r of ranked) {
    if (picked >= MAX_INSTALLS || r.score < PICK_THRESHOLD) break;
    const entry = catalog.entries.find((e) => e.id === r.id);
    if (!entry || !entry.installable || entry.core) continue;
    // One pick per group: two skills that do the same job would give two sets of rules for one page.
    if (entry.group && installs.some((i) => catalog.entries.find((e) => e.id === i.id).group === entry.group)) continue;
    installs.push(describe(entry, { ...r, skills: r.skills.length ? r.skills : skillsFor(entry, b) }, h, global));
    picked++;
  }
  // Rich motion: transitions.dev comes with Emil's motion skills without using up a pick. It is a set of small
  // CSS transitions for the page's controls, and the two together cover how things move and how states change.
  const motionLed = ['rich', 'scroll-story'].includes(b.motion);
  const trans = ranked.find((r) => r.id === 'transitions-dev');
  if (motionLed && trans && trans.score >= PICK_THRESHOLD && installs.some((i) => i.id === 'emil-skills') && !installs.some((i) => i.id === 'transitions-dev')) {
    const entry = catalog.entries.find((e) => e.id === 'transitions-dev');
    installs.push(describe(entry, { ...trans, reasons: [...trans.reasons, "comes with Emil's motion skills for rich motion, without using up a pick"], skills: [...trans.skills] }, h, global));
  }
  // Skills the person chose to add from the list of other available skills.
  const unknownAdds = [];
  for (const id of add.map((x) => String(x).trim()).filter(Boolean)) {
    const entry = catalog.entries.find((e) => e.id === id);
    if (!entry || !entry.installable) { unknownAdds.push(id); continue; }
    if (installs.some((i) => i.id === id)) continue;
    installs.push({ ...describe(entry, { id, score: 0, reasons: ['you chose to add it'], skills: skillsFor(entry, b) }, h, global), chosen: true });
  }
  // Every other installable skill, with what it does, so the person can choose more.
  const others = catalog.entries.filter((e) => e.installable && !installs.some((i) => i.id === e.id))
    .map((e) => ({ id: e.id, name: e.name, repo: e.repo, license: e.license, for: e.for, needsAccount: Boolean(e.needsAccount), steps: installSteps(e, skillsFor(e, b), h, global) }));
  // Tools that run in the person's own account: set up with their yes, not installed as skills.
  const coreTools = catalog.entries.filter((e) => e.coreTool).map((e) => {
    const r = ranked.find((x) => x.id === e.id);
    return { id: e.id, name: e.name, url: e.url, license: e.license, for: e.for, apply: e.apply, requires: e.requires, wanted: Boolean(r), reasons: r ? r.reasons : [], setup: e.setup[h] };
  });
  const considered = ranked.filter((r) => ![...installs, ...coreTools].some((i) => i.id === r.id)).map((r) => ({ id: r.id, score: r.score, reasons: r.reasons }));
  const coreReferences = catalog.coreReferences.map((id) => catalog.entries.find((e) => e.id === id)).filter((e) => e && e.coreReference).map((e) => ({ id: e.id, name: e.name, url: e.url, for: e.for, apply: e.apply, requires: e.requires }));
  return { host: h, installs, others, unknownAdds, coreReferences, coreTools, libraries: libraries(b), keepIfPresent: keepIfPresent(b), readOnly: readOnly(b).filter((e) => !e.core && !e.coreReference && e.kind !== 'library'), considered, unresolved: catalog.unresolved || [], houseStyle: b.deliverable === 'saas-site' };
}

// Code libraries a brief calls for. They are dependencies of the project, never skills: each is added only after
// the person says yes, with the version the catalog records.
export function libraries(brief) {
  const b = normalize(brief);
  const out = [];
  const add = (id, reason) => {
    const e = catalog.entries.find((x) => x.id === id && x.kind === 'library');
    if (e && !out.some((o) => o.id === id)) out.push({ id, name: e.name, package: e.package, install: e.install, license: e.license, repo: e.repo, for: e.for, reason });
  };
  if (has(b, 'video')) {
    add('motion-canvas', 'the brief asks for a video; Motion Canvas renders explainer videos from TypeScript (MIT)');
    if (REACT.has(b.stack)) add('remotion-skills', 'the brief asks for a video and the stack is React; Remotion is free for individuals and companies of up to 3 people, larger companies need its company licence');
    if (has(b, 'diagram')) add('manim', 'the video explains a diagram, maths or an algorithm');
  }
  if (has(b, 'lottie')) add('lottie-web', 'the brief has a Lottie animation to play');
  if (has(b, 'gif')) add('gifenc', 'the brief needs an animated GIF');
  if (has(b, 'canvas-graphics')) { add('two-js', 'a drawn, animated 2D graphic'); if (has(b, 'interactive-graphics') || has(b, 'diagram')) add('konva', 'people drag, resize or select shapes on the canvas'); }
  if (has(b, 'interactive-graphics') && has(b, 'data-tables')) add('ola', 'live numbers should glide to their new value');
  if (b.threeD === 'yes' && b.stack === 'html') add('lume', 'a 3D scene in a page with no framework (an alpha release; three.js stays the default)');
  return out;
}

// Animation libraries to keep if the project already uses one, instead of adding GSAP beside it.
export function keepIfPresent(brief) {
  const b = normalize(brief);
  if (b.motion === 'none') return [];
  return ['motion', 'animejs', 'shifty', 'tweenjs'].map((id) => catalog.entries.find((e) => e.id === id)).filter(Boolean).map((e) => ({ id: e.id, name: e.name, package: e.package, useWhen: e.useWhen }));
}

const MOTION_STEPS = {
  none: null,
  subtle: '- Motion is subtle here: feedback and small transitions, in CSS. Use GSAP only if something must play in steps (references/motion-and-graphics.md).',
  unsure: '- Build the still version first, then decide whether motion adds anything. Hover, press and focus stay in CSS; anything more uses GSAP (references/motion-and-graphics.md).',
  more: '- Build the still version first. Then animate with GSAP, and check the page both with and without reduced motion (references/motion-and-graphics.md).',
};

export function draftPrompt(brief, result) {
  const b = normalize(brief);
  const line = (label, v) => (v && String(v).trim() ? `- ${label}: ${String(v).trim()}` : null);
  const unknown = (v) => (v && String(v).trim() && !/^(unsure|not sure|unknown)$/i.test(String(v).trim()) ? v : 'not decided; propose one and say why');
  // An answer the agent chose after "pick for me" stays in the prompt, but never passes as the person's own.
  const answer = (field, v = b[field]) => (v && v === unknown(v) && pickedForThem(b, field) ? `${v} (your pick: they said "pick for me")` : v);
  // Every core skill is installed; only the ones marked to be read on every brief are read up front.
  const coreLines = result.installs.filter((i) => i.core).map((i) => `- ${i.name}, from ${i.repo}: installed for every brief. ${/^every brief/.test(i.read || '') ? `Read it on every brief: ${i.apply}.` : i.score >= PICK_THRESHOLD ? `This brief needs it: ${i.reasons.slice(1).join('; ')}. Learn it first (step 3).` : `Apply it here only if it fits: ${i.apply}.`}`);
  const toolLines = (result.coreTools || []).map((t) => `- ${t.name}, ${t.url}: ${t.wanted ? `${t.reasons.join('; ')}, so make it there, not with another library. It needs ${t.requires}.` : `only if the plan's one bold move turns out to be an interactive graphic.`}`);
  const picked = result.installs.filter((i) => !i.core && !i.chosen);
  const chosen = result.installs.filter((i) => i.chosen);
  const skills = picked.length
    ? picked.map((i) => `- ${i.name}, from ${i.repo}: ${i.reasons[0]}. Audit it and write its method before planning.`)
    : ['- None beyond the core set. This brief is covered by the Frontend Taste skill and the core set.'];
  const reads = result.readOnly.map((r) => `- ${r.name}, from ${r.repo}: ${r.for}. Read for patterns only.`);
  return [
    '# Design prompt',
    '',
    'Use the Frontend Taste skill (frontend-taste) for this work, from step 1. The answers below come from the Map my design interview; treat them as the brief.',
    '',
    '## The brief',
    line('Deliverable', b.deliverable + (b.isRedesign ? ' (redesign of an existing page; keep its content and behavior)' : '')),
    line('Subject', answer('subject')),
    line('Audience', answer('audience')),
    line('The one action people should take', answer('primaryAction')),
    line('Proof that exists', b.proof || 'none supplied; do not invent any'),
    line('Existing site or project', b.url),
    '',
    '## Look and feel',
    line('Mood', b.mood.join(', ') || unknown('')),
    line('References they like', b.references.join(', ')),
    line('Brand that is fixed', b.brand),
    line('Theme', answer('theme', unknown(b.theme))),
    line('How bold', answer('boldness', unknown(b.boldness))),
    result.houseStyle ? '- Category: tech or SaaS product site, so plan within references/saas-tech-style.md unless the brief says otherwise.' : null,
    '',
    '## Build',
    line('Stack', answer('stack', unknown(b.stack))),
    line('Motion', answer('motion', unknown(b.motion))),
    line('3D', answer('threeD')),
    line('Static assets needed', b.staticAssets ? 'yes (posters, sharing images or social graphics)' : null),
    line('Must also handle', b.needs.join(', ')),
    line('Languages and accessibility needs', b.languages),
    line('Constraints', b.constraints),
    line('Deadline', b.deadline),
    '',
    '## Core set (all installed; Frontend Taste stays in charge of the process; only skills marked "read it on every brief" are read up front, the rest when the brief or a step calls for them)',
    ...coreLines,
    ...(result.coreReferences || []).map((r) => `- ${r.name}, ${r.url}: always studied, never installed or copied. ${r.apply[0].toUpperCase()}${r.apply.slice(1)}.`),
    ...(toolLines.length ? ['', '## Tools (in the person\'s own account; ask before connecting)', ...toolLines] : []),
    '',
    '## Specialist skills picked for this brief (learn first, step 3)',
    ...skills,
    ...(chosen.length ? ['', '## Skills the person chose to add', ...chosen.map((i) => `- ${i.name}, from ${i.repo}: ${i.for || 'added by the person'}. Audit it before using it.`)] : []),
    ...(result.libraries && result.libraries.length ? ['', '## Libraries for this brief (add to the project only after the person says yes)', ...result.libraries.map((l) => `- ${l.name} (${l.package}, ${l.license}): ${l.reason}. Install with: ${l.install}`)] : []),
    ...(result.keepIfPresent && result.keepIfPresent.length ? ['', '## Animation already in the project', `- If the project already uses ${result.keepIfPresent.map((k) => k.name).join(', ')}, keep it for its job instead of adding GSAP beside it. Two animation libraries on one page give two timing systems.`] : []),
    ...(reads.length ? ['', '## Read for patterns, do not install', ...reads] : []),
    '',
    '## How to work',
    '- Look before you design: browse Godly (https://godly.design) and Inspora (https://www.inspora.design), note one principle from each of three to five entries, and only then write a direction.',
    b.motion in MOTION_STEPS ? MOTION_STEPS[b.motion] : MOTION_STEPS.more,
    '- Follow the ten steps of the Frontend Taste skill: write the plan with three directions, build the first screen alone, render at 1440, 768 and 390 px, score it, and fix it before building the rest.',
    '- Never invent customers, numbers, logos, quotes or features. Label sample data on the page.',
    '- Hand off with the direction, tokens, the specialist skills used and their repositories, the last rubric scores, and anything not visually checked.',
    '',
  ].filter((l) => l !== null).join('\n');
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  if (args.includes('-h') || args.includes('--help') || !args[0] || args[0].startsWith('--')) {
    console.log('Usage: node route-skills.mjs <design-brief.json> [--check] [--host claude-code|claude-ai|codex] [--global] [--add id,id] [--prompt-out design-prompt.md] [--json]');
    process.exit(args.includes('-h') || args.includes('--help') ? 0 : 1);
  }
  let brief;
  try { brief = JSON.parse(readFileSync(args[0], 'utf8')); } catch (e) { console.error(`route-skills: cannot read ${args[0]}: ${e.message}`); process.exit(1); }
  const missing = unanswered(brief);
  const unknown = unknownValues({ ...brief, host: opt('--host') || brief.host });
  if (!missing.length && unknown.length) {
    for (const u of unknown) console.error(`route-skills: "${u.field}" is "${u.value}", which is not one of: ${u.allowed.join(', ')}. Use the closest one and put the detail in "constraints".`);
    process.exit(1);
  }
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
    if (i.read) console.log(`  read: ${i.read}`);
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
  for (const t of result.coreTools) {
    console.log(`\n  [core tool] ${t.name}  ${t.url}\n  ${t.wanted ? `wanted: ${t.reasons.join('; ')}` : 'not needed for this brief so far'}\n  apply when: ${t.apply}\n  needs: ${t.requires}`);
    if (t.wanted) { console.log('  connect it, after a separate yes:'); for (const s of t.setup) console.log(`    ${s}`); }
  }
  if (result.libraries.length) {
    console.log('\nLibraries for this brief (project dependencies, not skills; add only after a yes):');
    for (const l of result.libraries) console.log(`  ${l.name}  [${l.package}, ${l.license}]\n  why: ${l.reason}\n    ${l.install}`);
  }
  if (result.readOnly.length) {
    console.log('\nRead for patterns only (not installable, never installed):');
    for (const r of result.readOnly) console.log(`  ${r.name}  https://github.com/${r.repo}  ${r.for}`);
  }
  for (const u of result.unresolved) console.log(`\nNot installed, no clear source: "${u.asked}" (${u.status}${u.candidates.length ? `; closest: ${u.candidates.join(', ')}` : ''}). Ask the person which project they mean.`);
  if (result.considered.length) console.log(`\nConsidered, not picked: ${result.considered.map((c) => `${c.id} (${c.score})`).join(', ')}`);
  console.log(opt('--prompt-out') ? `\nDesign prompt written to ${opt('--prompt-out')}.` : `\n${prompt}`);
}

// Run only when started directly, not when a test imports this file. Installers often link the skill folder
// instead of copying it, so compare real paths: with plain ones nothing would run, and the gate would seem passed.
const startedDirectly = () => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (process.argv[1] && startedDirectly()) main();
