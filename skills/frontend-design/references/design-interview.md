# Map my design: the discovery interview

When the person says **"Map my design"** (or "design with me", "start a design brief", or asks for a page with almost no brief), run this interview before step 1 of SKILL.md. It works like a good studio's first meeting: a few short rounds of questions, then the right specialist skills are set up, then a written design prompt that the rest of the workflow follows.

Do not run it when the brief already answers these questions, or for a narrow task ("fix the spacing on this card"). Then go straight to the workflow.

## Rules for asking

- Look first. Read the project, any URL they gave, uploaded files, and earlier briefs (`design-brief.json` or DESIGN.md). Never ask for something you can find.
- Ask one round at a time, three to six short questions, and wait for the answers.
- Give every question an easy way out: a short answer, "not sure", or "pick for me". "Pick for me" means you choose a default and say which.
- Only ask questions whose answer changes a decision. Never ask for something the skill should decide itself (the type scale, the exact colors).
- After each round, write the answers into `design-brief.json` in the project (fields below). In chat-only hosts, keep a short summary of the answers in the conversation instead.

## Round 1: what and for whom

1. What are we making? A landing page, a SaaS or product site, a personal portfolio, a web app screen, a dashboard, a component, a poster or social graphic, a redesign of something that exists, or something else.
2. What is it about, in a sentence? The product, the person, or the event. Add the website or project folder if there is one.
3. Who is it for, and what do they already know?
4. What is the one thing a visitor should do (book a demo, hire you, sign up, buy, read)?
5. What proof exists today: customers, numbers, quotes, shipped work? "None yet" is a fine answer; nothing gets invented.

## Round 2: look and feel

1. Three words for how it should feel, or a site, product, poster, or object whose feel you like (links help).
2. Is anything already fixed: a logo, colors, a typeface, a design system?
3. Light, dark, both, or pick for me?
4. How bold: quiet and precise, balanced, or bold and memorable?
5. Do you have mood images or a reference set to start from?

## Round 3: build and motion

1. What is it built with: plain HTML and CSS, React or Next.js, Vue or Nuxt, Svelte, Astro, a site builder, or pick for me?
2. How much motion: none, subtle (feedback and small transitions), rich (sequenced animation), or a scroll story (the page unfolds as you scroll)?
3. Should there be 3D on the page: no, maybe, or yes?
4. Do you also need static pieces: a poster, social graphics, or a sharing image?
5. Anything else it must handle: forms, dialogs, data tables, a diagram, illustration, comparing live prototypes, shadcn components?
6. Languages, accessibility needs, deadline, or other limits?

Skip any question the earlier answers or the project already settle. Most briefs need only two rounds.

## The brief file

Save the answers as `design-brief.json` in the project root (or the folder the person names):

```json
{
  "deliverable": "landing-page | saas-site | portfolio | web-app | dashboard | component | poster | social-graphics | redesign | other",
  "isRedesign": false,
  "subject": "one sentence",
  "url": "https://example.com or a project path",
  "audience": "who, and what they know",
  "primaryAction": "the one action",
  "proof": "what exists, or empty",
  "mood": ["three", "feel", "words"],
  "references": ["https://a-site-they-like.example"],
  "brand": "what is fixed, or empty",
  "theme": "light | dark | both | unsure",
  "boldness": "quiet | balanced | bold | unsure",
  "stack": "html | react | next | vue | nuxt | svelte | astro | other | unsure",
  "motion": "none | subtle | rich | scroll-story | unsure",
  "threeD": "no | maybe | yes",
  "staticAssets": false,
  "needs": ["forms", "dialogs", "data-tables", "diagram", "illustration", "mood-images", "prototype-variants", "components-shadcn", "design-system"],
  "host": "claude-code | claude-ai | codex",
  "languages": "",
  "constraints": "",
  "deadline": ""
}
```

`host` is where the person runs the agent; fill it from what you can see (a terminal and file tools mean Claude Code) rather than asking.

## Pick the skills and draft the prompt

Run the router (it lives in this skill's folder; run it from the project so the brief path resolves):

```
node <skill-folder>/scripts/route-skills.mjs design-brief.json --prompt-out design-prompt.md
```

It reads `scripts/skill-catalog.json` (the machine copy of references/skill-library.md), scores every repository against the answers, and prints:

- **Skills to install:** at most three repositories, each with the reason it fits, its license and audit date, and the exact install steps for the host.
- **Read for patterns only:** design-system code and repositories without a confirmed license. These are never installed.
- **Considered, not picked:** what scored too low, so the person can ask for one anyway.
- **The design prompt:** written to `design-prompt.md`, built from the answers, the picked skills, and this skill's workflow.

If Node is not available, apply the same logic by hand from the picking table in references/skill-library.md.

## Install, with the person's yes

Installing a skill adds someone else's instructions to the person's agent, so it always waits for their yes. Show the list (name, repository, license, why it fits) and ask once whether to install them.

- **Claude Code (terminal or desktop):** after the yes, run the printed commands, for example `npx skills add greensock/gsap-skills --skill gsap-scrolltrigger -a claude-code`. They install into the project's `.claude/skills/`; add `--global` to the router (or `-g` to each command) to install for every project. If a new skill does not show up, start a new session.
- **Codex:** the router prints `git clone` and copy commands into `~/.agents/skills/`.
- **claude.ai:** a skill cannot install other skills from inside a chat. Give the person the printed steps (download the repository, zip each skill folder, upload it in Settings under Skills) and carry on: step 3 of SKILL.md can still read the skill straight from GitHub, so the design does not wait on the upload.
- If they say no, or an install fails, carry on the same way: read the skill from its repository in step 3. Installation helps later sessions; it is not needed for this one.

Never install a repository marked read-only, never run a repository's own scripts, and never install anything the router did not list without asking.

## Then design

Show the drafted prompt in full and ask whether anything is wrong or missing. Apply their corrections to `design-brief.json`, run the router again if a routing answer changed, and then follow `design-prompt.md` from step 1 of SKILL.md. Step 3 audits the installed skills and writes their method into the plan.
