# Landscape Research

Reviewed 2026-12-16. This is a desk review of public repository metadata, READMEs, manifests, skill files, and license declarations. It is not a security audit or a claim that every transitive dependency was inspected.

The entries below identify the upstream license and implementation requirements as declared by each source at review time. A missing license declaration is treated as unknown. This repository uses original prose and no copied code, design templates, images, or bundled third-party assets.

## Repositories

| Project | Focus and capability | Upstream license | Declared implementation or use requirements | What this toolkit takes conceptually |
| --- | --- | --- | --- | --- |
| [Hallmark](https://github.com/nutlope/hallmark) | Design skill with theme choices, new builds, redesigns, deterministic slop checks, browser screenshots, and visual gates. | MIT | Node 18+ for its installer and scripts. Browser checks need Puppeteer Core and Chrome; static checks can run without them. | Separate release-blocking gates from craft polish; preserve real product behavior during redesign; inspect the rendered page. No themes, photos, or scripts are copied. |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | Agent skill for 54 editorial diagram types and imports/exports; output can be self-contained HTML and SVG. | MIT | Skill installer is optional. The upstream includes Python helpers and optional import/export/MCP utilities. It describes standalone HTML/SVG examples as requiring no build, JavaScript, or external image dependency. | Choose a representation that clarifies the user's information and use a consistent visual grammar. No templates, examples, or helpers are copied. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Design commands for creating, refining, critiquing, and auditing interfaces; deterministic detector plus browser-aware workflows. | Apache-2.0 | Node is needed for its installer; a self-contained Rust engine ships or is downloaded once. Live inspection uses an installed browser. The repository also has a large Rust/JavaScript contributor toolchain. | Keep critique actionable and separate deterministic findings from aesthetic judgment. No engine or rules are copied. |
| [Astryx](https://github.com/meta/astryx) | Brandable, agent-ready design system with React components, themes, and accessible patterns. | MIT | Built on React 19+ and StyleX; development uses a pnpm workspace and multiple packages. | Respect an existing design system and its tokens before inventing new primitives. No components or styles are included. |
| [Hairline](https://github.com/lucasmarkes/hairline) | Small collection of interactive isometric line figures for React or plain DOM. | MIT | Published figures are described as dependency-free; React is a peer option. The monorepo uses modern Node and browser testing for development. | Treat illustration as product-specific communication or feedback, not filler. No figures are copied. |
| [21st.dev Agent Skills](https://github.com/21st-dev/skill) | Skills for finding, generating, iterating, installing, and publishing React/shadcn components, themes, and templates. | Apache-2.0 | Uses the 21st CLI and service; publishing and account workflows require a 21st API key and network access. | Component discovery can be an optional adapter after the method is stable. The core remains provider- and registry-independent. |
| [Unslop](https://github.com/heydamir/unslop) | Redline-style redesign workflow for improving generic-looking screens while retaining product meaning. | CC BY 4.0 | No root runtime manifest was found in the reviewed tree. Live-site inspection and image generation depend on tools available in the host agent. | Audit the product first, fix one visual layer at a time, and put visual richness into meaningful product content. Credit is required for copies or adaptations; none are included here. |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Art direction, image/reference workflow, and browser-based consistency checks across multiple skills. | MIT | Node 22+ and Chrome, Edge, or Chromium; ffmpeg is optional. Upstream says its scripts install no extra packages and need no API key. | Make a reference and direction useful inputs, and use repeatable browser checks when possible. No references, images, or scripts are copied. |
| [Frontend Craft](https://github.com/nattergabriel/frontend-craft) | Skill combining a new-build process, redesign process, visual foundations, and a catalog of generic-design tells. | No repository SPDX license or LICENSE file surfaced in this review. | The reviewed tree is Markdown skill/reference content with no root package manifest. | Use the idea of identifying recurring defaults during review. Do not reuse text or implementation unless licensing is clarified. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Structured design intelligence with style, color, typography, UX rules, chart types, and multiple stack targets. | MIT | Repository advertises Python 3.x and contains Python data tooling plus a separate Node CLI. | Design-system recommendations can be made from structured criteria; keep our first method human-readable and independent of its dataset. |
| [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Subject-grounded visual direction and practical rules for typography, layout, color, and implementation. | The skill folder includes Apache-2.0 terms; repository-level metadata does not declare one common license. | The reviewed skill is Markdown guidance with no runtime package requirement. | Ground visual choices in subject matter and make the page's characteristic idea visible. No source wording is copied. |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | Skill collection including React best practices and a web-interface review skill with bundled rules. | No repository SPDX license or LICENSE file surfaced in this review. | The repository has a Node package and uses YAML for build tooling. The web review skill reads its bundled guideline snapshot. | Make reviews concrete and traceable; avoid copying the rule snapshot while the repository license is unclear. |
| [Emil Kowalski Skills](https://github.com/emilkowalski/skills) | Focused skills for animation, interaction, design engineering, and review. | MIT | The published skills are Markdown. The repository's main contribution is expert guidance rather than an application runtime. | Treat motion as a response to user action, with attention to timing, easing, interruption, and reduced motion. No skill text is copied. |

## License and dependency policy

- Check both repository metadata and the exact file or subdirectory before reusing material. A repository can contain skills with separate licenses.
- Do not infer a license from public availability or an install command.
- Keep license, attribution, and source links next to any future adapted material.
- Prefer independent descriptions of shared design principles over copying distinctive phrasing, rule lists, screenshots, datasets, or code.
- Keep optional browser, image, registry, and model tools outside the core skill unless a later milestone justifies them.
- Recheck upstream licenses and requirements before adding an integration; repositories and dependencies change over time.

## Second review: what changed the skill (2026-12-16)

A landing page made with the first version of this skill scored as generic in review. A static scan of it found 8 reflex patterns (warm cream ground, tracked caps labels in a monospace face, middle-dot meta strings, one italic phrase per headline, near-black text, overused faces) and 3 system-drift problems (14 font sizes, 8 radius values, many off-scale spacing values). It had also never been rendered. The second milestone responds to both causes.

| Source | What it showed | What this toolkit now does, in its own words |
| --- | --- | --- |
| [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (Apache-2.0) | A calibration list of the looks generated pages currently converge on, a two-pass plan-then-review process, and a "spend boldness in one place" principle. | Reflex list with written reasons required; design plan with three directions and a reflex check; one bold move. No wording copied. |
| [Hallmark](https://github.com/nutlope/hallmark) (MIT) | Gates in tiers (floor, reflex, finish), the hero built and reviewed alone first, a fresh reviewer with the final word, checks at several widths. | Floor, reflex, and craft tiers in the scanner; first screen built and rendered alone; fresh critic with only screenshots. No code copied. |
| [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0) | Deterministic detectors for generated tells, run before the agent reports done; findings ranked P0 to P3. | A small, original, dependency-free scanner run every round; P0 to P3 levels kept. |
| [Vision-guided iterative refinement for frontend code generation](https://iclr.cc/virtual/2026/10018663) (ICLR 2026) | A vision model critiquing the rendered page and guiding revisions improved results by up to 17.8 percent over three refinement cycles. | Required render-critique-fix loop, three rounds by default. |
| Rubric Labs, "Can polish be automated?" (the page read then is gone; the closest current post is ["Autonomous Iteration"](https://rubriclabs.com/blog/autonomous-iteration)) | A build and critique loop with a 1 to 5 visual rubric (hierarchy, contrast, spacing, genericness) and a stop rule when gains flatten. | Eight-axis 1 to 5 rubric with a pass bar and a three-round stop. |
| [SaaSFrame, landing page trends 2026](https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples) | Current strong product pages show the real interface or an interactive demo in the first screen, keep navigation short, and favour specific proof. | Landing-page reference with a first-screen test (claim, one proof, one action). |

The numeric type rules (measure, leading, scale) follow long-standing book typography practice; contrast thresholds follow WCAG 2.x. They are stated here as defaults with reasons, not copied from any source.

## Third review: guidance from open-source design systems (2026-12-17)

The skill was strong on look and weak on use: it said little about labels, keyboard, states, forms, or what happens at 200 percent zoom. This review read the written guidance (design docs, decision records, accessibility criteria, and agent skill files, not every code file) in the eight repositories listed in skills/frontend-design/references/reference-sites.md, and restated what applied.

| Source | What it showed | What this toolkit now does, in its own words |
| --- | --- | --- |
| [Impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0) | Surfaces sorted into modes that set how bold to be; the brief overriding house rules; refine keeps a direction, redesign replaces it; a longer list of generated tells; harden and polish passes; critique through several kinds of user. | Persuade, Operate, Read, and Experience modes in the brief and plan; "the brief wins" and refine-versus-redesign in SKILL.md; new reflex entries (gradient text, side stripes, emoji icons, decorative glass, hero-metric template, needless modals); a stress pass, five-person critique, and polish order in visual-qa.md. |
| [Anthropic skills](https://github.com/anthropics/skills) (frontend-design, webapp-testing, web-artifacts-builder) | Wait for the page to settle before inspecting it; look first, then act. | Render guidance waits for the network and fonts before each screenshot (render.mjs already did). |
| [GOV.UK Frontend](https://github.com/alphagov/govuk-frontend) (MIT) | Accessibility acceptance criteria per component: contrast, not color alone, semantic markup, every input method, markup order, announced changes, headings, focus, labels and hints, and working when JavaScript, CSS, or both fail, at 400 percent zoom and with user colors. | references/accessibility-and-states.md sections 1 to 3 and 10; new hard stops in visual-qa.md. |
| [IBM Carbon](https://github.com/carbon-design-system/carbon) (Apache-2.0) | Keyboard and screen-magnifier testing (messages placed near their cause); realistic example content instead of lorem ipsum; quick task motion versus rarer expressive motion with fixed durations; tokens named by role. | Motion timings and the task-versus-expressive split in taste-rules.md; role-named color tokens; realistic content rule; messages beside their action. |
| [Primer React](https://github.com/primer/react) (MIT) | A live region announces reliably only if it exists before the change; dialog duties (focus in, focus back, Escape, inert background, a visible cover, safe initial focus for destructive actions); a label reference to a missing element leaves no name. | Sections 2, 7, and 8 of accessibility-and-states.md. |
| [React Aria](https://github.com/adobe/react-spectrum) (Apache-2.0) | Hover is unreliable on touch and hybrid devices; focus rings shown for keyboard use; visible labels; validation on commit rather than every keystroke, server errors shown on their fields; right-to-left layouts with logical properties and the lang and dir attributes. | Sections 4, 6, and 10 of accessibility-and-states.md. |
| [Radix Primitives](https://github.com/radix-ui/primitives) (MIT) | Follow the WAI-ARIA patterns, and copy well-tested native behavior where they are silent; components live in a finite set of named states. | Section 1 and the state table in section 5 of accessibility-and-states.md. |
| [awesome-design-systems](https://github.com/alexpate/awesome-design-systems) (Unlicense) | An index of public design systems, not guidance itself. | Kept as a place to find more references. |

The scanner gained seven checks from this review: four floor checks (`focus-removed`, `zoom-blocked`, `missing-lang`, `missing-alt`) and three reflex checks (`gradient-text`, `side-stripe`, `emoji-icons`), with a new fixture and test. No text or code was copied from any of these repositories.

## Fourth review: design engineering, WCAG 2.2, and a bug audit (2026-12-19)

The skill covered direction, taste, and the accessibility floor, but said little about how a page feels to use: feedback timing, motion numbers, type-setting details, performance, and the details a screenshot hides. This round also audited the skill for errors.

| Source | What it showed | What this toolkit now does, in its own words |
| --- | --- | --- |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) ([repository](https://github.com/vercel-labs/web-interface-guidelines)) | A long checklist of interaction, animation, layout, content, form, performance, and visual details: loading-state delays, URL state, optimistic updates, hit areas, concentric radii, layered shadows, `color-scheme` and `theme-color`, typographic punctuation, no `transition: all`. | references/interaction-craft.md sections 1 and 3 to 7; `transition-all` and `paste-blocked` scanner checks. One rule was not taken: it allows `maximum-scale=1` to stop iOS input zoom, which conflicts with WCAG; the skill keeps inputs at 16 px instead. |
| [Emil Kowalski, animation review standards](https://github.com/emilkowalski/skills) and [writing on interface animation](https://emilkowal.ski/ui/great-animations) | Decide whether to animate by how often a thing is seen; ease-out for entering, never ease-in for UI; duration bands; scale from about 0.95, never 0; origin at the trigger; transitions for interruptible motion; review motion slowed down. | references/interaction-craft.md section 2; motion timings in taste-rules.md aligned to it. Numbers rounded and restated. |
| [Anthropic frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (current version) | Care with CSS specificity so section and element styles do not cancel; words as design material; the two-pass plan and review. | Step 6 (now step 7) in SKILL.md asks for tokens in custom properties, flat selectors, and container queries. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C Recommendation) | New criteria: focus not obscured, target size minimum (24 px), dragging movements, consistent help, redundant entry, accessible authentication. | accessibility-and-states.md sections 3, 4, and 6; new hard stops in visual-qa.md; render.mjs reports controls under 24 px. |
| [web.dev Core Web Vitals](https://web.dev/articles/vitals) | Good thresholds at the 75th percentile: LCP 2.5 s, INP 200 ms, CLS 0.1. | Performance budgets in interaction-craft.md section 7; `img-no-size` scanner check. |

Errors fixed in the same round:

- references/reference-sites.md lived in `docs/research/`, outside the skill folder, so installs that copy only the skill lost it while SKILL.md and portfolio-experience.md still pointed there. Moved into the skill.
- Script paths read as relative to the project rather than to the skill folder; SKILL.md now says so and shows full commands.
- The reflex font lists in taste-rules.md and the scanner differed; they now match.
- render.mjs skipped the contrast check for any color not written as rgb(), so OKLCH, lab, and color() values (which the skill recommends) passed silently. It also ignored text transparency, compared text on gradients and photos against the wrong color, used a font check that reports undeclared fonts as loaded, and passed Puppeteer a wait option it does not accept. All fixed.
- slop-scan.mjs missed Tailwind's `outline-none`, `outline: 0px`, fonts set in CSS custom properties or loaded with next/font, and sizes inside clamp(); its zoom check matched any `maximum-scale` starting with 1 by accident of a word-boundary match and missed values below 1 (it now flags anything below 2, the zoom WCAG requires text to reach), and it could read fragment links such as `#bad` as colors. All fixed, with fixtures and tests.

## Fifth review: specialist skill library (2026-12-20)

The owner asked for four specialist skills (shown in a design creator's Instagram post) to be added, and for the skill to pick the best one for a brief, audit it, and learn it before designing. The post said five skills; the fifth was cut off in the screenshots and was not guessed. Each source was found on GitHub directly, not through the post's links.

| Skill | Source and license | Audited |
| --- | --- | --- |
| canvas-design | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/canvas-design), Apache-2.0; bundled fonts under the SIL Open Font License | commit c82f95b (2026-12-04) |
| gsap-skills | [greensock/gsap-skills](https://github.com/greensock/gsap-skills), MIT | commit aed9cfd (2026-04-21) |
| emil-design-eng and siblings | [emilkowalski/skills](https://github.com/emilkowalski/skills), MIT | commit 82d613b (2026-12-17) |
| threejs-skills | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills), MIT | commit 0e18186 (2026-10-19) |

What changed: skills/frontend-design/references/skill-library.md records each skill's method in this skill's own words, when to pick it, and where it conflicts with this skill (for example canvas-design's bundled fonts include reflex faces, and gsap-skills recommends GSAP for any animation request where this skill prefers CSS first). SKILL.md gained step 3: pick, audit, learn, then apply. No text or files from these repositories were copied or bundled.

## Sixth review: inspiration, animation, interactive graphics, and an audit (2026-12-22)

The owner asked for three tools, each with one job: Godly for inspiration before a design direction is set, Unicorn Studio for interactive graphics, and GSAP for animation. The owner then asked for an audit of the whole repository.

| Source | What it showed | What this toolkit now does, in its own words |
| --- | --- | --- |
| [Godly](https://godly.design) | A curated gallery of current websites with separate pages for heroes, calls to action, footers, apps, and logos. Every page also has a text version at the same address plus `.md`, so an agent without a browser can read it. The older godly.website leads to a different site. | Step 4 starts there, before any direction; how to use it is at the top of reference-sites.md. |
| [GSAP](https://gsap.com) 3.15.1, its [standard license](https://gsap.com/community/standard-license/) and [greensock/gsap-skills](https://github.com/greensock/gsap-skills) (MIT, commit aed9cfd) | Every plugin is free, for commercial sites too. The one use the license rules out is a no-code animation tool that competes with Webflow. | GSAP joins the core set. CSS keeps hover, press, and focus. |
| [Unicorn Studio](https://www.unicorn.studio) 2.6.6: its documentation, [runtime guide for agents](https://www.unicorn.studio/unicornstudio-llms.txt), terms, pricing, and [component package](https://github.com/hiunicornstudio/unicornstudio) (MIT, commit 590040d) | Scenes are designed in the person's own account and placed with an embed ID. Agents connect through its MCP server after the person signs in. The runtime is proprietary and only for its own scenes; free scenes carry a mark, and commercial sites need the paid plan. | A tool the router offers, never an install. Its setup appears only when the brief asks for an interactive graphic, and it waits for its own yes. |

Measured in Chrome for this review, because the documentation does not say or says it only in part:

- A Unicorn Studio scene keeps moving when the visitor has asked for reduced motion. Paused, it shows its first frame.
- Text faded in with GSAP's `autoAlpha` cannot be reached with the Tab key until it appears. With `opacity` it can, and reaching it makes it appear.
- A ScrollTrigger start of `top 75%` near the end of a page never fires, so the content stays invisible. `clamp()` fixes it when the trigger is created while the page loads; created later, it also needs `ScrollTrigger.refresh()`.
- Compressed sizes: GSAP core 28 KB, ScrollTrigger 18 KB, SplitText 4 KB, the Unicorn Studio runtime 64 KB.

A community skill for Unicorn Studio (in [MengTo/Skills](https://github.com/MengTo/Skills), MIT) was read and not added: it covers embedding but not reduced motion, a fallback, or the license.

Errors found by the audit and fixed in the same round:

- The router did nothing when its folder was reached through a link, and exited as if all was well, so the interview gate seemed passed. The skills installer links the folder for Claude Code when it installs for more than one agent. The router now compares real paths, and a test runs it through a link.
- The router offered Anthropic's frontend-design skill for install. It has the same name as this one, so installing it replaced this skill's files. It is now read-only, and a test keeps any skill with that name out.
- Four repositories had no skill names, so their install command added every skill in the repository (seven, in one case). All now install by name.
- The interview gate accepted empty answers marked as the person's own, dropped choices made after "pick for me", and ignored values it did not know, such as a mistyped motion level or host. It also turned addresses into lower case, which breaks some links, and read "no" to posters as a yes.
- render.mjs took the full-page screenshot without scrolling, so lazy images and scroll reveals were blank while the report said there were no problems. It now scrolls first, reports text that never appeared and movement under reduced motion, and has a `--motion` run.
- slop-scan.mjs missed Tailwind's bracketed text sizes and purple-to-blue gradients, and arrows inside a nested element. It counted screen-reader text in a headline as a visual accent.
- taste-rules.md said to ease in when something leaves; interaction-craft.md said never to. Both now say ease out.
- 83 links were opened. Prettyfolio now leads to a gambling site and two portfolios are offline, so all three were removed. Bestfolios and React Aria have new addresses.
- Vercel's Web Interface Guidelines now has a license (MIT). It is a checklist rather than a skill, so it stays read-only.
- Two tests failed on Windows because of path and line-ending differences. The files now have one line ending everywhere, and the tests run on three systems.

## Seventh review: three skills from a hands-on test (2026-12-24)

The owner asked for the skills in MakeUseOf's article "I use these 5 Claude Code skills to make vibe-coded apps look less vibe-coded" (read 2026-12-24) to be reviewed and added. The article tested five skills on one app. Its verdict keeps three: Anthropic's frontend-design to start a new app, break-ui to finish before anyone else sees it, and Impeccable for an app that works but looks generic. It found Taste Skill calm and readable and would skip UI UX Pro Max, whose result was generic and which shipped a heading bug because it never opened the page. All five were already in the library; each repository was read again at its current commit.

| Skill | Source and license | Checked | Where it now sits |
| --- | --- | --- | --- |
| frontend-design (Anthropic) | [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design), Apache-2.0 | commit 719bc4d | Core set, to study: read before every plan. It cannot be installed, because it shares this skill's name and replaces it. |
| break-ui (Emil Kowalski) | [emilkowalski/skills](https://github.com/emilkowalski/skills), MIT | commit 82d613b, unchanged since 2026-12-17 | Core set, installed on its own for every brief; runs in step 9. |
| Impeccable (Paul Bakaus) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable), Apache-2.0 | commit a6ee310 | Picked per brief: redesigns, and offered in step 9 when a working page still looks generic. Not in the core set: a run is slow, it can add controls nobody asked for, and its installer offers an edit-time hook that needs the person's yes. |

What changed in the skill, in its own words: the plan step tests the plan by imagining a similar product and changing whatever comes out the same; the content step names actions by what people do and keeps one name per action through a flow; the review step breaks every data screen with realistic worst-case data, offers Impeccable where a working page still reads as generic, and ends by taking one decoration away. break-ui left the emil-skills pick so it is never installed twice.

## Eighth change: the skill is renamed Frontend Taste (2026-12-24)

The owner renamed the skill Frontend Taste (folder and name `frontend-taste`; the GitHub repository keeps its name) and asked for Anthropic's frontend-design to be installed. The shared name was the only reason it could not be: two skills with one name share a folder, so the second install replaced the first. Anthropic's skill now installs first in the core set. Frontend Taste says in its description and in a section of SKILL.md that it leads the work when both are loaded and uses Anthropic's skill as its base; where they differ, the brief wins, then Frontend Taste's rules. A test keeps any installable skill from carrying the name frontend-taste. The README says how to remove an old `frontend-design` copy of this skill before installing the two.

## Ninth review: libraries, more skills, Inspora, and the owner's audit plan (2026-12-28)

The owner sent 14 animation and graphics libraries, 10 skill repositories from a screenshot (then "remove duplicates"), Inspora, Cinetic and transitions.dev, and an audit plan. Every repository was cloned and read at the commit given in skills/frontend-taste/references/skill-library.md.

- **Libraries:** Motion, Anime.js, Shifty, TweenJS, Ola, Lottie Web, two.js, Konva, Lume, Motion Canvas, Manim and gifenc are MIT. They are code a project adds, so they are catalogued as libraries with pinned install commands and suggested only when a brief asks for their job. two.js also ships a user skill (`two-js`), which is installable. Motion's repository has two skills, but they are for working on Motion itself. Remotion's skills repository has no licence file, and Remotion asks companies of more than 3 people for a company licence, so its skills are read-only. AffectUI was in both lists; it is one entry.
- **Skills:** six of the ten (Impeccable, UI UX Pro Max, Taste Skill, Hallmark, Emil Kowalski's skills, Anthropic's skills) were already in the library. New: No Slop UI (MIT), no-slop-design (MIT), design-anti-slop (MIT by its README, no LICENSE file; the owner's list cut its author's name short, and it is prathameshagrawal/design-anti-slop), affectUI (MIT; Pro items paid), Cinetic (MIT; builds on Remotion) and transitions.dev (its own licence: free for personal and commercial use, no redistribution of the library; Pro and its agent paid).
- **Duplicates removed:** the five core skills that were described twice (in the core table and again in the repository list) now appear once, with the unique facts merged into the core section. Skills that do the same job are grouped (direction, slop review, video) and the router picks at most one per group.
- **Inspora:** a hand-picked gallery with no licence for the work it shows, no account needed to browse and no agent integration. It sits beside Godly as a page to study.

The audit plan, checked against the repository:

| Claim | Finding | Done |
| --- | --- | --- |
| P0: installs are unpinned | Right. One `@latest` in the README, and every router command took the repository's current state | Installer fixed at 1.12.2 and every skill pinned to a full commit (the installer honours `owner/repo#commit`; tested). Libraries carry versions. A test bans `@latest` and unpinned commands. A security section in SKILL.md and README |
| P0: no confirmation gate | Partly wrong: installs already waited for a yes and the router lists only catalogued sources | Stated as an explicit allowlist and read-before-running rule; offline mode written down |
| P1: no precedence order | Partly right: the order existed in two places and put the brief above the accessibility floor | One order in SKILL.md, floor first, the other two places point to it |
| P1: split the core into required and optional | Conflicts with the owner's "mandatory irrespective of the context" (2026-12-22) | Every core skill still installs; only Anthropic's frontend-design is read on every brief, break-ui at step 9, the rest when a brief or step calls for them. The router's prompt says which |
| P1: GPL scope unclear | Right | A plain-language note in the README on what the GPL covers and which linked tools cost money |
| P2: scanner misses modern patterns | Right for class helpers and Tailwind v4: caps labels in cn(), clsx() and template literals, and viewport-only sizes in @theme and text-[12vw] were missed | Fixed, with fixtures and tests. CI already ran on every push and pull request |
| P2: screenshot tool should fail gracefully | Already true: render.mjs stops with code 3 and lists what it tried; the claim named slop-scan, which needs no browser | No change |
| P2: one command to clean up after the rename | Right, with a trap: a folder called frontend-design can now be Anthropic's skill, so deleting every such folder would remove it | doctor.mjs tells the two apart and removes only old copies with `--clean` |
