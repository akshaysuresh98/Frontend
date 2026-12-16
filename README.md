# Frontend

An LLM-agnostic design intelligence toolkit for coding agents. It helps agents make deliberate visual choices, build usable interfaces, and inspect the rendered result before calling the work done.

The project starts with one universal methodology packaged as an [Agent Skill](https://agentskills.io/specification). It is plain Markdown, keeps its core instructions short, and loads the detailed references only when the task needs them. There are no model APIs, package installs, frameworks, or build steps in the core.

## The method

1. Understand the product, audience, primary task, existing implementation, and constraints.
2. State a design direction that could only fit this product.
3. Turn that direction into content hierarchy, visual language, and interaction behavior.
4. Implement in the project's existing stack and keep every important control functional.
5. Inspect the rendered experience across screen sizes and states.
6. Fix the highest-impact usability and craft issues, then report what was checked.

The toolkit covers design intelligence, art direction, design engineering, diagrams and illustrations, interaction design, and visual quality review. Its quality checks distinguish hard usability and accessibility failures from aesthetic judgments. A gradient, card, serif, or animation can be right when the product gives it a reason.

## Repository map

- **skills/frontend-design/SKILL.md** — portable, discoverable entry point for compatible agents.
- **skills/frontend-design/references/design-methodology.md** — full brief-to-build process.
- **skills/frontend-design/references/visual-qa.md** — review sequence and anti-slop checks.
- **docs/research/** — source and license audit, plus product-site references.
- **CONTRIBUTING.md** — rules for extending the methodology without importing unreviewed material.

No Claude-, Codex-, Cursor-, or Gemini-specific adapter is included in this first milestone. Compatible agents can read the same skill. Setup paths differ by agent; see the official [Agent Skills specification](https://agentskills.io/specification).

## Use the skill

With the community skills installer, run:

**npx skills@latest add akshaysuresh98/frontend --skill frontend-design**

Or copy the skills/frontend-design directory into a skills directory your agent supports. You can also open SKILL.md and follow it directly without installing anything.

## Principles

- A design direction is a product decision, not a decorative theme.
- Use the product's real content, data, assets, and behavior as design material.
- Keep existing product behavior and project conventions during redesigns.
- Prefer clear hierarchy and specific detail over decoration and repeated patterns.
- Verify visuals in a browser when one is available; disclose when it is not.
- Treat anti-slop signals as questions to investigate, not an absolute ban list.
- Never invent product claims, metrics, integrations, or customer evidence.

## Status

The first milestone establishes the universal design method and documents the research basis. Separate skills for deeper visual communication, interaction engineering, deterministic QA, agent adapters, and evaluation examples can follow without changing the core format.

## License

This repository is released under the GNU General Public License version 3.0. Third-party projects listed in the research notes remain under their own licenses; they are not bundled here.
