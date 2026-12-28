# Contributing

The skill is a universal design methodology. Keep it useful across coding agents and frameworks.

## Core rules

- Keep the canonical skill in the portable Agent Skills format: a folder whose name matches the required name field, with a SKILL.md using the required name and description metadata.
- Keep everything the skill reads inside `skills/frontend-taste`. Installers copy only that folder, so a link to `docs/` or the repository root breaks after install.
- Keep the core instructions model-agnostic and tool-optional. Mention browser, screenshot, image, or registry tools as capabilities to use when available, never as a required provider.
- Prefer universal Markdown documentation. Add an agent-specific adapter only when it solves a real compatibility gap that the skill format cannot address.
- Preserve the distinction between hard usability or accessibility failures and aesthetic choices.
- Keep the reflex list current. When generated pages converge on a new default, add it to references/taste-rules.md and, where it can be detected from source, to scripts/slop-scan.mjs with a fixture and a test.
- Scripts stay optional and dependency-free. They may use a browser library that is already installed, but must never install one, and must exit with a clear message when it is missing.
- Treat existing project behavior, content, and design systems as constraints unless the user requests a change.
- Do not add third-party code, images, rules, datasets, or distinctive text without reviewing the exact source, license, dependency, and attribution requirements.
- Record upstream sources and review dates for any future research-driven guidance.
- Run code samples in a browser before adding them, with reduced motion on and off. The samples in references/motion-and-graphics.md must also pass scripts/slop-scan.mjs, which a test checks.
- Never list a skill named `frontend-taste` as installable: it would replace this one. Every installable skill needs `pin`, the full commit you read; update it only after reading what changed. Install commands use a fixed installer version, never `@latest`. Code libraries are `kind: library` with a pinned `install` command, never installable as skills. Give the exact skill names for every installable repository.
- The studio team's jobs are in `agents/`, the process in references/team.md, and the skills each one learns in `scripts/team-roles.json`. A new installable skill needs a specialist who learns it (a test checks). Keep agent descriptions under 220 characters, because Claude Code loads them in every session. Add a specialist only for work that explores alone, makes its own piece or reviews; work on the same page belongs to the page's one maker.

## Tests

```
node --test tests/*.test.mjs
```

They need Node 18 or later and nothing else. The screenshot tests use Chrome or Edge when `playwright-core` or Puppeteer is installed, and otherwise check that the script stops cleanly. GitHub runs all of them on Linux, macOS, and Windows for every push and pull request, so keep paths and line endings portable.

## Changes to the methodology

Explain the problem the change solves, its effect on an agent's workflow, and how a contributor can tell whether it helped. Prefer a small, task-focused rule over a growing list of aesthetic prohibitions.

Keep examples clearly labeled as examples. Avoid turning a favored style into a universal default. When a change adds a dependency, explain why the core cannot stay dependency-free.

## Future integrations

Before adding an adapter or tool integration:

1. Inspect the upstream source and current documentation.
2. Check the exact license and all bundled dependencies or scripts.
3. Identify network, account, browser, or model requirements.
4. Keep the integration optional and provide a useful path without it.
5. Document what data it reads or writes and when the user must be involved.

## Reports and proposals

File issues or pull requests with a concrete example: brief, project context, current failure, proposed change, and expected evidence. Do not submit credentials, API keys, customer data, or private screenshots.
