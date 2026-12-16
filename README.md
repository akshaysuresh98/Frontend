# Frontend

An LLM-agnostic design intelligence toolkit for coding agents. It helps agents make deliberate visual choices, build usable interfaces, and inspect the rendered result before calling the work done.

The project starts with one universal methodology packaged as an [Agent Skill](https://agentskills.io/specification). It is plain Markdown, keeps its core instructions short, and loads the detailed references only when the task needs them. There are no model APIs, package installs, frameworks, or build steps in the core.

## The method

1. Understand the product, audience, primary task, existing implementation, and constraints.
2. Calibrate against the current generated-page defaults, and study three real references.
3. Write a design plan (three directions, one chosen, tokens, wireframe, one bold move) and attack it for defaults.
4. Write the content, then build the first screen alone in the project's existing stack.
5. Render, look, score, and fix: a required loop at three widths, up to three rounds, with a fresh critic where possible.
6. Build the rest, repeat the loop, and report scores, screenshots, and what was checked.

The toolkit covers design intelligence, art direction, design engineering, diagrams and illustrations, interaction design, and visual quality review. Its quality checks distinguish hard usability and accessibility failures from aesthetic judgments. A gradient, card, serif, or animation can be right when the product gives it a reason.

## Repository map

- **skills/frontend-design/SKILL.md** — portable, discoverable entry point for compatible agents.
- **skills/frontend-design/references/design-methodology.md** — full brief-to-build process.
- **skills/frontend-design/references/taste-rules.md** — the reflex list and numeric rules for type, color, spacing, layout, copy, imagery, and motion.
- **skills/frontend-design/references/landing-pages.md** — first-screen test and section anatomy for product pages.
- **skills/frontend-design/references/visual-qa.md** — hard stops, render protocol, scored rubric, and the fresh-critic brief.
- **skills/frontend-design/scripts/slop-scan.mjs** — dependency-free static scan for reflex patterns and system drift.
- **skills/frontend-design/scripts/render.mjs** — screenshots at three widths plus measurements, using a browser library that is already installed.
- **tests/** — fixtures and tests for the scanner (`node --test tests/*.test.mjs`).
- **docs/research/** — source and license audit, plus product-site references.
- **CONTRIBUTING.md** — rules for extending the methodology without importing unreviewed material.

No Claude-, Codex-, Cursor-, or Gemini-specific adapter is included in this first milestone. Compatible agents can read the same skill. Setup paths differ by agent; see the official [Agent Skills specification](https://agentskills.io/specification).

## Use the skill

With the community skills installer, run:

**npx skills@latest add akshaysuresh98/frontend --skill frontend-design**

Or copy the skills/frontend-design directory into a skills directory your agent supports. You can also open SKILL.md and follow it directly without installing anything.

The two scripts are optional helpers and need only Node 18 or later:

**node skills/frontend-design/scripts/slop-scan.mjs path/to/page.html**

**node skills/frontend-design/scripts/render.mjs path/to/page.html --out ./design-review**

The render script uses Playwright or Puppeteer if one is already installed and never installs anything. Without one, use your agent's own browser or screenshot tool.

## Principles

- A design direction is a product decision, not a decorative theme.
- Use the product's real content, data, assets, and behavior as design material.
- Keep existing product behavior and project conventions during redesigns.
- Prefer clear hierarchy and specific detail over decoration and repeated patterns.
- Render and look before calling work done; when nothing can render, say the work is not visually checked.
- Reflex patterns are not banned, but each one needs a written reason before it ships.
- Prefer concrete numbers (scale, measure, spacing, contrast) over mood words.
- Never invent product claims, metrics, integrations, or customer evidence.

## Status

The first milestone established the universal design method and research basis. The second adds calibration against generated-page defaults, numeric taste rules, a landing-page reference, a required render-and-critique loop, and two optional scripts. Separate skills for deeper visual communication, interaction engineering, deterministic QA, agent adapters, and evaluation examples can follow without changing the core format.

## License

This repository is released under the GNU General Public License version 3.0. Third-party projects listed in the research notes remain under their own licenses; they are not bundled here.
