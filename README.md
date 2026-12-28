# Frontend

Frontend Taste (`frontend-taste`), a design skill for coding agents. It makes an agent choose a visual direction on purpose, build an interface people can use, and look at the rendered result before it calls the work done.

For bigger jobs it works like a small design studio: one lead and ten specialist agents, who follow a process learned from how Koto, Pentagram, Landor, Wolff Olins and others describe their own ([The studio team](#the-studio-team)).

It is one [Agent Skill](https://agentskills.io/specification) written in plain Markdown, with five optional helper scripts. It works with any agent that can read a skill folder. There are no model APIs, package installs, frameworks, or build steps in the core.

## Why it exists

Agent-built pages usually fail in one of two ways, and the skill is built against both.

1. **Defaulting.** Left to its habits, a model produces the same few looks for every brief: warm cream paper, a serif headline with one italic word, small all-caps monospace labels, "A · B · C" meta lines, an arrow on every button. Asking for "something distinctive" does not stop this. A named list of these defaults, plus a written reason for any one you keep, does.
2. **Designing blind.** Code that was never rendered and looked at is a guess. Spacing, hierarchy, line breaks, and weight only show on screen.

So the skill pairs **calibration** (a list of reflex patterns and concrete numbers for type, color, spacing, and copy) with a **required render loop** (screenshots at three widths, a scored rubric, and fixes, repeated until the page passes).

## Quick start

Install it with the community skills installer:

```
npx skills@1.12.2 add akshaysuresh98/Frontend --skill frontend-taste
```

Or copy `skills/frontend-taste` into any skills folder your agent reads. You can also point an agent at `skills/frontend-taste/SKILL.md` and ask it to follow it, with nothing installed.

**Updating from frontend-design.** Until 24 December 2026 this skill was called `frontend-design`, the same name as Anthropic's skill, which now installs with the core set. On a computer that has the old copy:

Run `node skills/frontend-taste/scripts/doctor.mjs` (or the copy inside your installed skill) to see what is there, and `--clean` to remove old copies of this skill. It tells this skill's old copy apart from Anthropic's skill of the same name, which it never touches, and it never removes anything without `--clean`. Or by hand:

1. Delete the old folder wherever it was installed: `.claude/skills/frontend-design` in a project, `~/.claude/skills/frontend-design` for all projects, and `.agents/skills/frontend-design` or `~/.agents/skills/frontend-design` if the installer or Codex put one there. In claude.ai, delete the old frontend-design skill in Settings, under Skills.
2. Install this skill under its new name with the command above (in claude.ai, upload a ZIP of `skills/frontend-taste`).
3. Install Anthropic's skill, which now has the folder to itself: `npx skills@1.12.2 add anthropics/skills#719bc4d770751e89b8937629f83a2f87bcdef070 --skill frontend-design -a claude-code`. The Map my design router prints this step with the rest of the core set.

To start from a thin brief, say **Map my design**. The agent must ask, and wait for your answers to, two or three short rounds of questions (what it is, who it is for, the one action, the feel, the stack, motion and 3D), lists your always-installed core set (Anthropic's frontend-design, Astryx, Hallmark, 21st.dev, Hairline, Unslop, GSAP, break-ui) plus up to three skills picked for the brief, then every other skill in the library with a line on what it does so you can add any, shows you the install commands and installs them once you say yes, and drafts a design prompt from your answers before it starts designing.

Three tools have a fixed job in every design:

| Tool | Job | When |
| --- | --- | --- |
| [Godly](https://godly.design) | inspiration | browsed before any design direction is set |
| [Unicorn Studio](https://www.unicorn.studio) | interactive graphics | only when a live graphic is the page's one bold move. It runs in your own account, so the agent asks before connecting it. The free plan puts a mark on each graphic, and commercial sites need the paid plan |
| [GSAP](https://gsap.com) | animation | anything beyond a simple hover or press, which stay in CSS. Free, for commercial sites too |

Or ask for design work as you normally would, for example:

```
Use the frontend-taste skill to build a personal portfolio for a GTM engineer. Read the portfolio-experience reference, use only verified work and outcomes, and make the case studies easy to inspect.
```

The agent reads the brief and the code, writes a short design plan, builds the first screen, renders and scores it, fixes it, then finishes the rest and reports what it checked.

## How it works

The skill runs ten steps, after an optional step 0 (the Map my design interview). The full detail is in [SKILL.md](skills/frontend-taste/SKILL.md).

1. **Read the brief and the project.** Goal, audience, key task, constraints, existing design system.
2. **Audit before changing anything.** Record current routes, content, forms, and behavior so a redesign keeps them, and screenshot the current state if possible.
3. **Pick a specialist skill, audit it, learn its method.** For posters, scroll-driven animation, component feel and prototypes, interactive graphics, or 3D, the agent picks the best fit from an audited library (Anthropic's canvas-design, GreenSock's gsap-skills, Emil Kowalski's design-engineering skills, CloudAI-X's three.js skills), checks its license and commit, reads it, and writes down the method and any conflicts before designing.
4. **Browse Godly, then study three references.** Three to five entries from the gallery and three strong sites with the same job, viewed rendered, before any direction is written. Take the principle, never the copy, colors, or layout.
5. **Write the design plan, then attack it.** One idea, three directions narrowed to one, tokens (4 to 6 colors, one or two typefaces, a type scale, a spacing scale, two or three radii), a wireframe of the first screen, one bold move, and a reflex check against the calibration list.
6. **Write the content first.** Real product words, within the copy budgets.
7. **Build the first screen alone.** Navigation and hero only, so a weak start is cheap to fix.
8. **Render, look, critique, fix (required).** Static scan, screenshots at about 1440, 768, and 390 px (and a second set with the page moving, if it animates), score with the rubric, fix the three biggest problems, repeat.
9. **Review and refine.** Behavior and accessibility first, then content and hierarchy, layout, type, and surface details.
10. **Hand off clearly.** Direction, tokens, final scores, screenshots, what was checked at which widths, and any reflex pattern kept with its reason.

## The studio team

A component or a small fix needs one pair of hands. A new product needs somebody to find the idea, somebody to draw it, somebody to make it move, and somebody who did not make it to say what is wrong. So bigger jobs run as a team. You talk to one person, the lead. The lead talks to the rest.

| Who | Does | Learns from the library |
| --- | --- | --- |
| **Lead** (creative director) | talks to you, decides, builds the page | this skill |
| **Brand strategist** | finds the one idea and the words | Anthropic frontend-design, no-slop-design, design-anti-slop |
| **Art director** | draws a direction as a real first screen; up to three work at once and cannot see each other's | Anthropic frontend-design, Taste Skill, Hallmark, canvas-design, Godly, Inspora |
| **Design systems designer** | turns the chosen screen into tokens and component rules | Astryx, 21st.dev, No Slop UI, Carbon, Primer |
| **Builder** | builds the second and third screen from those rules | No Slop UI, affectUI, Emil Kowalski's design engineering, GOV.UK, React Aria |
| **Motion designer** | decides how the page itself moves and answers | GSAP, Emil's animate and choreograph, transitions.dev, Kitchen UI |
| **Animator** | makes separate moving pieces: launch films, interactive graphics, 3D, GIFs | Cinetic, Unicorn Studio, three.js skills, two.js |
| **Graphic artist** | makes still pieces: posters, sharing images, diagrams | canvas-design, Diagram Design, Hairline |
| **Design critic** | judges the look from pictures only, and did not make it | the rubric, Impeccable, Unslop, Hallmark |
| **Quality tester** | tries to break it at 11 widths, by keyboard, while it is resized, with awkward content | break-ui, Emil's fix-layout-shift and mobile-native |
| **Producer** | project management: sizes the team, checks every stage, compares the result with what you asked | the team script |

**The process** has seven stages, and none starts until the one before has passed: Brief, Idea, Direction, First screen, Whole page, Checks, Hand-over. You answer the interview, agree the installs and the team, and pick one of the directions. Each stage leaves a file behind, so you can open any of them.

**Three sizes,** because every helper agent uses tokens of its own:

| Size | Helper runs | For |
| --- | --- | --- |
| Solo | none | a component, one poster, a fix |
| Small | about 3 | one page in a known direction |
| Full | about 10 | a new product with no brand yet plus one more hard part, such as rich motion or a film |

The lead tells you the number, and roughly how many tokens it means, before anything starts. In the trial one helper used about 230,000 tokens, so the full team is a big spend: about 2.3 million for ten helpers, against about 0.7 million for the small team of three. To choose yourself, say "use the full team", "small team", "work solo" or "use at most five helpers".

**How to use it**

```
Use the frontend-taste skill to design a launch page for my product. Use the team.
```

In Claude Code you can also call one specialist by name, for example `@frontend-taste:critic` with a few screenshots, or ask for "the frontend-taste tester". They appear once the skill is installed; in a project folder, Claude Code asks you to trust the folder first. Their short descriptions add about 450 tokens to each session. In Codex, a general helper reads the same job description. In a claude.ai chat there are no helpers, so the same roles take turns in one conversation, and the hand-over says that the reviews were not independent.

The process is in [team.md](skills/frontend-taste/references/team.md), the job descriptions are in [agents/](skills/frontend-taste/agents), and what each agency says, with links and dates, is in [agency-process.md](docs/research/agency-process.md). What happened when the team was tried for real is in [team-trial.md](docs/research/team-trial.md).

## The checks

**Three tiers of finding.**

- **Floor:** blocks delivery. Unreadable or low-contrast text, broken or inaccessible controls, severe overflow, or a redesign that drops required content or behavior.
- **Reflex:** a generated-page default. Allowed only with a written `design-reason`.
- **Craft:** system drift, such as too many font sizes, radius values, or off-scale spacing. Fix it, or write a `design-reason` when the subject itself causes it (a device's own corners, for example).

**Numbers instead of mood words.** From [taste-rules.md](skills/frontend-taste/references/taste-rules.md):

- Type scale ratio 1.2 to 1.333, with 6 to 8 sizes per page.
- Body text 17 to 20 px on marketing pages, 14 to 16 px in product UI, never under 12 px.
- Line length 45 to 75 characters; line height 1.45 to 1.65 for body, 0.95 to 1.1 for display.
- One spacing scale on a 4 px base; two or three radius values.
- 4 to 6 named colors and one accent; body contrast at least 4.5:1, aiming for 7:1.
- Headline about 4 to 10 words, subhead 25 words or fewer, landing pages around 5 to 7 sections.
- Three quick tests: name swap (would a competitor's name fit?), squint (does the hierarchy survive a blur?), and five seconds (does a stranger know what it is, who it is for, and what to do?).

**The rubric.** Each round scores nine axes from 1 to 5: first-screen clarity, hierarchy, distinctiveness, typography, space and alignment, color discipline, responsive composition, finish, and interaction feel. The page passes when there are no P0 or P1 findings and every axis scores 4 or more. Where the agent can start a sub-agent, a fresh critic sees only the brief, the plan, and the screenshots, so it judges what is on screen rather than what the code meant.

**Three rounds at most.** If a fourth seems needed, the direction is wrong, and the agent goes back to the plan instead of polishing.

**When nothing can render.** The agent still runs the static scan, avoids effects it cannot predict without seeing them, and hands the work off as "built, not visually checked", with the exact steps for you to check it.

## The scripts

They need only Node 18 or later and are optional. The skill works without them.

### slop-scan.mjs: static scan

```
node skills/frontend-taste/scripts/slop-scan.mjs path/to/page.html [more paths] [--json] [--strict]
```

It reads HTML, CSS, JSX, TSX, Vue, Svelte, and Astro files (including Tailwind classes, fonts set in CSS custom properties, and next/font imports) and lists floor, reflex, and craft findings with the file, line, a sample, and a reason. Floor checks include blocked zoom, removed focus styles, missing `lang` or `alt`, text under 12 px, type sized only in `vw`, and blocked paste. Craft checks include too many sizes or radii, off-scale spacing, `transition: all`, and images without a size. It also checks GSAP and Unicorn Studio code: motion that ignores the reduced-motion setting, debug markers left on, animated layout properties, graphics without a description, and scripts without a fixed version. `--json` prints machine-readable output. `--strict` exits with code 2 when floor findings or unwaived reflex findings remain, which suits a CI check.

To keep a reflex pattern on purpose, write its reason in the source and the scanner marks it waived:

```html
<!-- design-reason: caps-labels: the airline-ticket direction uses printed caps codes -->
```

Example output on the test fixture (shortened):

```
floor 1 · reflex 10 · craft 1 · waived 0

[floor] small-text at tests/fixtures/reflex.html:8
  font-size: 11px
  Text under 12px is hard to read; keep readable text at 14px or more and legal or meta text at 12px minimum.

[reflex] headline-accent x1 at tests/fixtures/reflex.html:15
  Ship work that matters.
  One word set apart in italic, bold or color inside a headline is a default. Let the whole line carry the emphasis.
```

### route-skills.mjs: the Map my design router

```
node skills/frontend-taste/scripts/route-skills.mjs design-brief.json [--check] [--host claude-code|claude-ai|codex] [--global] [--add id,id] [--prompt-out design-prompt.md] [--json]
```

It reads the interview answers in `design-brief.json`, scores every repository in `skill-catalog.json` against them, and prints the core set and at most three more skills to install (with the reason, license, audit date, and exact install steps for the host), the other skills you can add with `--add`, the pages to study, the setup for Unicorn Studio when the brief asks for an interactive graphic, the repositories to read for patterns only, and a design prompt drafted from the answers. It stops when a required answer is missing (exit code 4) or a value is not one it knows (exit code 1). For Claude Code the steps are `npx skills@1.12.2 add <repo>#<commit> --skill <name> -a claude-code`; for claude.ai they are upload steps, because a skill cannot install other skills from inside a chat; for Codex they are `git clone` and copy commands. It never installs anything itself: the agent asks you first.

### team.mjs: the studio team's producer

```
node skills/frontend-taste/scripts/team.mjs plan design-brief.json [--size solo|small|full] [--max-runs N] [--no-agents] [--page index.html]
node skills/frontend-taste/scripts/team.mjs brief critic --stage checks
node skills/frontend-taste/scripts/team.mjs gate checks
node skills/frontend-taste/scripts/team.mjs status
```

`plan` reads the finished interview brief, decides who is needed and why the others are not, counts the helper runs, and saves the plan to `design-team/board.json`. `--max-runs` sets a ceiling: it gives up the least useful runs first, says which, and keeps the last critic longest. `brief` prints the message one specialist starts with: its job, what to read, the one or two skills to learn, and the only files it may write. `gate` looks at what a stage left behind and stops with exit code 6 when something is missing: a picture at any of the 11 widths, a review older than the page, a review by the maker, a score under 4, or a motion score under 4 when you asked for rich motion. It starts, installs and changes nothing itself.

### doctor.mjs: old copies after the rename

```
node skills/frontend-taste/scripts/doctor.mjs [--clean] [--dir <skills folder>] [--json]
```

Lists every `frontend-design` and `frontend-taste` folder in `.claude/skills` and `.agents/skills`, in the current folder and the home folder. It recognises an old copy of this skill by its own scripts and words, and Anthropic's frontend-design by its name, and leaves Anthropic's alone. It exits with code 5 while old copies remain; `--clean` removes them (a link, not the folder it points to). claude.ai keeps skills online, so check Settings by hand there.

### render.mjs: screenshots and measurements

```
node skills/frontend-taste/scripts/render.mjs <url-or-html-file> [--out ./design-review] [--widths 1440,768,390|sweep] [--state "#pricing"] [--scheme dark] [--motion] [--steps steps.json]
```

For each width it saves `<width>-fold.png` (the first screen) and `<width>-full.png` (the whole page, after scrolling through it once so lazy images and scroll reveals are in the picture), plus `report.json` with measurements: horizontal overflow, smallest rendered text, number of font sizes, fonts that are not available, low-contrast text (any CSS color format, including OKLCH, with transparency blended in), text over images, canvases or gradients that needs a check by eye, text still invisible after scrolling, anything that keeps moving with reduced motion on, controls under 24 px, images without a size, broken images, console errors, failed requests, whether the first heading and first action fit the first screen, and how many all-caps labels render. The measurements are prompts for review, not verdicts; the agent still has to look at the screenshots.

`--widths sweep` renders 11 widths from 320 to 1920, which catches the layouts that break between the usual three. `--steps steps.json` then walks the page through its states at each width from a fresh load: a JSON list of `{"click": selector}`, `{"hover": selector}`, `{"press": key}`, `{"scroll": selector or px, "offset": px}`, `{"resize": [width, height]}`, `{"wait": ms}` and `{"shot": name}` steps, saving `<width>-step-<nn>-<name>.png` for each shot. A click that something else covers is reported as one a person could not make, and a resize that leaves the page wider than the window is reported too. Use it for menus, dialogs, a demo people tap, and each state of a pinned section, which a full-page picture shows only as a long blank gap.

When no browser can start here, `scripts/render-on-github.yml` renders the page on GitHub's machines instead, on a temporary branch, and only after the person's yes (references/visual-qa.md, "Render on GitHub, after a yes").

The normal run asks the page for reduced motion, so everything must be visible and still. Add `--motion` for a page that animates: it saves one screenshot per screen on the way down (`<width>-motion-1.png` and so on) and `report-motion.json` beside the first set.

It uses Playwright or Puppeteer only if one is already installed, and never installs anything. It starts the library's own browser if there is one, otherwise the Google Chrome or Microsoft Edge already on your computer, so no browser download is needed. To turn screenshots on once: `npm install -g playwright-core`. Set `CHROME_PATH` to pick a browser yourself. If no library is found or no browser can start, it exits with code 3 and the agent falls back to its own browser or screenshot tool.

## Repository map

```
Frontend/
├── README.md                          this file
├── CONTRIBUTING.md                    rules for extending the skill
├── LICENSE                            GNU GPL v3.0
├── .github/workflows/test.yml         runs the tests on Linux and Windows for every push
├── .github/workflows/test-macos.yml   runs them on macOS for every push to main, without being cancelled by the next push
├── skills/
│   └── frontend-taste/
│       ├── SKILL.md                   entry point agents read: calibration and the ten steps
│       ├── .claude-plugin/plugin.json lets Claude Code list the ten specialists as agents
│       ├── agents/                    one job description per specialist of the studio team
│       ├── references/
│       │   ├── team.md                the studio team: seven stages, who makes and checks each, sizes, files, reviews
│       │   ├── taste-rules.md         reflex list and numeric rules for type, color, spacing, layout, copy, imagery, motion
│       │   ├── landing-pages.md       first-screen test and section anatomy for product pages
│       │   ├── portfolio-experience.md portfolio narrative, evidence, motion, and recruiter usability
│       │   ├── interaction-craft.md   feedback, motion durations and easing, type details, theme, forms, performance, finish kit
│       │   ├── motion-and-graphics.md GSAP for animation, Unicorn Studio for interactive graphics: when, how, and tested code
│       │   ├── design-interview.md    the Map my design interview, brief file, routing, installing with your yes, drafted prompt
│       │   ├── skill-library.md       audited specialist skills and every GitHub repo the skill uses, how to pick and audit one
│       │   ├── reference-sites.md     how to use Godly, and where to find more references (sites, portfolios, galleries, design systems, repos) and how to use them
│       │   ├── saas-tech-style.md     house style for tech and SaaS sites: framed column, product window on a vivid panel
│       │   ├── visual-qa.md           hard stops, render protocol, stress pass, rubric, fresh-critic brief, polish order
│       │   ├── accessibility-and-states.md  labels, keyboard, focus, states, forms, dialogs, zoom, translation, failures
│       │   └── design-methodology.md  full brief-to-build process
│       └── scripts/
│           ├── route-skills.mjs       maps interview answers to skills, install steps and a drafted design prompt
│           ├── team.mjs               sizes the team, writes each specialist's brief, checks each stage
│           ├── team-roles.json        which library skills each specialist learns
│           ├── doctor.mjs             finds and, with --clean, removes old copies from before the rename
│           ├── skill-catalog.json     machine copy of the skill library that the router reads
│           ├── slop-scan.mjs          static scan for floor, reflex and craft findings (no dependencies)
│           ├── render.mjs             screenshots at three widths or a sweep, still or moving, states by steps, plus measurements (uses an installed browser library)
│           └── render-on-github.yml   workflow that renders a page on GitHub's machines, on a temporary branch, after the person's yes
├── tests/
│   ├── slop-scan.test.mjs             scanner tests: node --test tests/*.test.mjs
│   ├── route-skills.test.mjs          router picks, the interview gate, install steps per host, drafted prompt, catalog matches the library
│   ├── team.test.mjs                  job descriptions, team sizes, briefs, and every way a stage gate must fail
│   ├── helpers.mjs                    front matter check shared by two tests
│   ├── doctor.test.mjs                finds old copies after the rename and leaves Anthropic's frontend-design alone
│   ├── skill-structure.test.mjs       every reference and script the skill names exists inside the skill folder; frontmatter is valid
│   ├── render.test.mjs                render script: usage, screenshots, hidden text and movement, or a clean exit 3 without a browser
│   └── fixtures/
│       ├── reflex.html                page full of reflex patterns the scanner must catch
│       ├── a11y.html                  page with accessibility floor problems and newer flourishes the scanner must catch
│       ├── briefs/                    seven interview answer sets the router is tested on, two of them incomplete
│       ├── motion-bad.html            GSAP and Unicorn Studio mistakes the scanner must catch
│       ├── motion-good.html           the same page done right, which must pass
│       ├── moving.html                a page that keeps moving and hides a line, which the render script must report
│       ├── tailwind.tsx               small text, a gradient and an arrow written in Tailwind
│       ├── clean.html                 page that must pass, including a design-reason waiver
│       ├── device-radii.html          a phone frame whose corner radii a written reason waives (a craft finding)
│       ├── quiet.html                 page that must pass: fragment links, fluid type with rem, replaced focus style
│       ├── engineering.html           viewport-only type, transition all, unsized image, blocked paste, font in a custom property
│       └── component.tsx              Tailwind outline-none and transition-all, next/font imports
└── docs/
    └── research/
        ├── agency-process.md          how agencies describe their process, how teams of agents fail, and what was concluded
        ├── team-trial.md             the first run with real helper agents: what they found, what it cost, what is unproven
        └── landscape.md               source and license audit, and the research behind each change
```

## Principles

- A design direction is a product decision, not a decorative theme.
- Use the product's real content, data, assets, and behavior as design material.
- Keep existing product behavior and project conventions during redesigns.
- Prefer clear hierarchy and specific detail over decoration and repeated patterns.
- Render and look before calling work done; when nothing can render, say so.
- Reflex patterns are not banned, but each one needs a written reason before it ships.
- Prefer concrete numbers over mood words.
- Never invent product claims, metrics, integrations, or customer evidence.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short: keep the skill portable and model-agnostic, keep the reflex list current and back each scanner rule with a fixture and a test, keep the scripts optional and dependency-free with no installs, and review the license of anything brought in from elsewhere.

## Status

- **Milestone 1:** the universal design method and its research basis.
- **Milestone 2:** calibration against generated-page defaults, numeric taste rules, a landing-page reference, the required render-and-critique loop, and the first two scripts.
- **Milestone 3:** an interaction and accessibility floor drawn from the guidance in eight open-source design systems and skills (GOV.UK Frontend, IBM Carbon, GitHub Primer, React Aria, Radix, Impeccable, Anthropic's skills), page modes, a stress pass, and seven new scanner checks. See docs/research/landscape.md.
- **Milestone 4:** portfolio-specific experience guidance for personal sites and career portfolios, including evidence-first case studies, GTM/operations artifacts, motion guardrails, and recruiter usability checks.
- **Milestone 5:** an interaction-craft reference (feedback timing, motion durations and easing, type-setting details, theme surfaces, forms, performance budgets, finish kit), composition and art-direction rules, WCAG 2.2 additions, a ninth rubric axis for interaction feel, references moved inside the skill folder so installs keep them, and fixes to both scripts: the render check now reads any CSS color format, blends transparency, flags text on images, really detects missing fonts, and reports small targets and console errors; the scanner now reads Tailwind and next/font and has four new checks.
- **Milestone 6:** a specialist skill library (canvas-design, gsap-skills, emil-design-eng and its siblings, threejs-skills, plus Anthropic frontend-design and Impeccable), each audited for license, commit, method, and conflicts, and a new step 3 that picks the best fit for the brief, audits it, and learns its method before any design work. A structure test now fails if the skill links to a file outside its folder. Every GitHub repository the skill mentions (design skills, design-system code, illustration) now lives in that one library file, with its license, review date, and when to pick it.
- **Milestone 7:** the Map my design interview (step 0), modelled on Map my GTM: short rounds of questions saved to `design-brief.json`, a router that maps the answers to the best-fit skills in the library with install steps for Claude Code, claude.ai, or Codex, installs only after your yes, and drafts the design prompt the rest of the workflow follows. Seven router tests.
- **Milestone 8:** the interview is a hard gate. SKILL.md opens with the rule: ask, wait for the person's answers, never fill them in. Each answer is marked in the brief as said by the person, confirmed by them, or "pick for me"; the router refuses to pick skills or draft a prompt until all 14 required questions are answered, and `--check` lists the ones still open. Tests fail if the gate or the question list goes missing.
- **Milestone 9:** an always-installed core set (Astryx, Hallmark, 21st.dev, Hairline, Unslop), listed first for every brief with when to apply each and what it needs, on top of which the router picks up to three more. Kitchen UI (dqnamo.com/lab) is in the core set as a reference studied for every brief: it publishes no source, package or license, so it cannot be installed.
- **Milestone 10:** the install step also lists every other installable skill with a one-line description; `--add id,id` puts the ones you pick into the install list with their steps. Read-only repositories are never offered.
- **Milestone 11:** three tools with a fixed job: Godly is browsed before any design direction, GSAP joins the core set for animation, and Unicorn Studio makes interactive graphics, with a new reference (motion-and-graphics.md) whose code was run in Chrome. An audit in the same round fixed the problems it found: the interview gate did nothing, and so seemed passed, when the installer linked the skill folder instead of copying it; the add list offered a skill that replaced this one; four repositories were installed without naming the skill; full-page screenshots left lazy images and scroll reveals blank; the gate accepted empty answers and ignored mistyped ones; one gallery link led to a gambling site; and two tests failed on Windows. The tests now run on Linux, macOS and Windows for every push. See docs/research/landscape.md.
- **Milestone 12:** the three skills a December 2026 MakeUseOf test recommended are now part of the workflow. break-ui (Emil Kowalski) joins the core set and runs in step 9 on every screen that shows data, before anyone else sees it. Anthropic's frontend-design is read before every plan as a page to study, since installing it would replace this skill. Impeccable is picked for redesigns and offered when a working page still looks generic. The plan step gained the article's same-answer test, the content step its plain-words rules, and the review step its last pass that takes one decoration away.
- **Milestone 13:** the skill is renamed Frontend Taste (`frontend-taste`), so Anthropic's frontend-design no longer shares its folder and now installs first in the core set. Frontend Taste leads the work and uses Anthropic's skill as its base. If you installed the skill before this change, see "Updating from frontend-design" in Quick start.
- **Milestone 14:** an audit round and new sources. Every install is pinned to the commit that was read and a fixed installer version; SKILL.md gained one order for when rules disagree and a security section; every core skill still installs, but only Anthropic's frontend-design is read on every brief. The library gained No Slop UI, no-slop-design, design-anti-slop, affectUI, Cinetic and transitions.dev, read-only Remotion skills, Inspora as a gallery beside Godly, and 12 animation and graphics libraries kept as project dependencies, never skills. Skills that do the same job are grouped so only one is picked. A project's PRD can answer most of the interview, which still asks what it leaves open. The scanner now reads Tailwind v4 @theme sizes and class lists built with cn(), clsx() and template literals, and doctor.mjs finds old copies from before the rename.
- **Milestone 15:** fixes from the first full test (a made-up SaaS page and its launch film): a page check for when no browser can render (code checks, a provisional score, never a pass), a launch-video section in references/motion-and-graphics.md, a fallback for reading Godly and Inspora as text, the router's printed list now says when each skill is read, and Cinetic's real setup needs and a rule for music it cannot clear.
- **Milestone 16:** fixes from the second test (a Dynamic Island to-do page and its film): rich motion now picks Emil Kowalski's motion skills (animate, choreograph, review-animations) with transitions.dev alongside; a new `product-demo` need for a live demo of the product built in the page's own code, apart from Unicorn Studio's visual effects; a written `design-reason` can now waive a craft finding (never a floor one); when no browser works, the person is asked for phone and computer screenshots, which then count as the rendered check; and the macOS test run has its own workflow, so a newer push no longer cancels it while it waits for a Mac.
- **Milestone 17:** fixes from checking the second test page in a real browser. `render.mjs` gains `--steps` (clicks, hovers, key presses, scrolling to a point in a pinned section, resizing the open window, and a named picture per state), `--widths sweep` (11 widths from 320 to 1920), and a note in its report when a page has a pinned section. The visual check now says to sweep the widths and resize both ways before calling a page responsive, that a full-page picture draws a pinned section as a blank gap that is not a fault, and how to render on GitHub when no browser works, after a yes that names the repo and whether it is public, with the clean-up of the temporary branch. The scan reports `width-read-once`: a scroll effect set up for the window width at load instead of inside `gsap.matchMedia()`.
- **Milestone 18:** the studio team. Ten specialist agents (brand strategist, art director, design systems designer, builder, motion designer, animator, graphic artist, design critic, quality tester, producer) and a lead follow a seven-stage process, built on what about 30 agency pages and articles say about their own work and on what is known about teams of agents. Each specialist learns the fitting skills from the library; every installable skill now belongs to at least one of them. `team.mjs` sizes the team to the job, writes the briefs and checks every stage. In Claude Code the specialists load as agents of their own. In a first trial of six helper runs, the critic and the tester found the faults that the skill alone had missed on an earlier page; what is still unproven is in docs/research/team-trial.md. The install steps for claude.ai now say to zip the skill's folder itself, as its current documentation asks.

Possible next steps: deeper skills for visual communication and interaction engineering, agent-specific setup notes, and worked before-and-after examples.

## Security

Skills run with the agent's permissions, so the skill treats installing one as a trust decision. It installs only what its library lists, pins every install to the commit that was read (`owner/repo#<commit>`) and a fixed installer version, never uses `@latest`, shows the full list with licences and paid parts, and waits for a yes. Libraries carry the version that was checked. The rules, references, scanner and router work with no network. The details are in SKILL.md, under "Security: what may be installed or run".

## License

Released under the GNU General Public License version 3.0. Third-party projects named in the research notes keep their own licenses and are not bundled here.

What it covers: the files in this repository (the skill's text, references and scripts). If you change them and share the result, the GPL applies to what you share. Pages and code an agent writes for you while following the skill are yours, like the output of any other GPL tool, unless you copy the skill's own text or scripts into them. This is a plain reading, not legal advice.

The skills, libraries and services it points to keep their own terms, and some cost money: Unicorn Studio's paid plan for commercial sites, Remotion's company licence for companies of more than 3 people, paid tiers at 21st.dev, affectUI and transitions.dev. GSAP is free, also for commercial sites. Each entry in skills/frontend-taste/references/skill-library.md names its licence.
