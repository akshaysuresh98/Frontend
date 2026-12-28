# Map my design: the discovery interview

When the person says **"Map my design"** (or "design with me", "start a design brief", or asks for a page with almost no brief), run this interview before step 1 of SKILL.md. It works like a good studio's first meeting: a few short rounds of questions, then the right specialist skills are set up, then a written design prompt that the rest of the workflow follows.

Do not run it when the brief already answers these questions, or for a narrow task ("fix the spacing on this card"). Then go straight to the workflow.

## Starting from a PRD or the software itself

When the project has a product requirements document, a spec, a README, or working code, read those first: what the software does, who uses it, its screens, its data, its stack, and any brand or design system. Then:

1. Fill in every required answer the documents settle, and note where each came from ("PRD, section 2").
2. Show all of them to the person in one round as statements to confirm or correct ("The PRD says operators compare many releases at once; is that the audience?"), and add the questions the documents leave open. A confirmed answer is marked `confirmed`; an open one is asked like any other.
3. Never mark an answer from a document as `user` or `confirmed` before the person says it is right. The documents shorten the interview; they never replace it.

With the confirmed brief, the router picks skills, libraries and pages to study. Add any skill the router listed as "other" when the documents show a need the answers do not capture (for example `--add affectui` for a product with agent screens), and say which part of the document led to it.

## The gate (read this first, every time)

The interview is a gate, not a suggestion. Earlier versions let the agent fill in answers and move on; that is the failure this section prevents.

1. **Ask every required question below,** unless the person has already answered it in this conversation or confirmed it in the brief. Asking is the job; guessing is not.
2. **Wait for the reply.** Send one round, end your turn, and continue only when the person answers.
3. **Record and mark each answer at once** in `design-brief.json`: the value in its field, and in `sources` how you got it: `user` (they said it), `confirmed` (you found it and they said it is right), or `pick-for-me` (they asked you to choose; write your choice in the field, and say what you chose). An empty value is not an answer, except for `proof`, `mood`, `brand` and `needs`, where "none" is a real one. "Pick for me" on `proof` or `brand` means there is none yet: never make one up.
4. **Re-read the brief and run the check** before each later step (picking, installing, drafting, designing) and whenever you resume: `node <skill-folder>/scripts/route-skills.mjs design-brief.json --check`. Exit code 4 means questions are still open; it prints them. Ask exactly those.
5. **Never edit `sources` to get past the check,** and never mark something `user` that the person did not say.

### Required questions checklist

Copy this into the brief's working notes and tick items off as answers arrive. The router holds the same list; a test fails if they differ.

- [ ] `deliverable` (round 1): what are we making
- [ ] `subject` (round 1): what it is about
- [ ] `audience` (round 1): who it is for
- [ ] `primaryAction` (round 1): the one action
- [ ] `proof` (round 1): what proof exists
- [ ] `mood` (round 2): how it should feel, or references
- [ ] `brand` (round 2): what is already fixed
- [ ] `theme` (round 2): light, dark, both
- [ ] `boldness` (round 2): how bold
- [ ] `stack` (round 3): what it is built with
- [ ] `motion` (round 3): how much motion
- [ ] `threeD` (round 3): 3D or not
- [ ] `staticAssets` (round 3): posters or social graphics too
- [ ] `needs` (round 3): forms, dialogs, tables, diagram, and so on

## Rules for asking

- Look first. Read the project, any URL they gave, uploaded files, and earlier briefs (`design-brief.json` or DESIGN.md). Do not make the person type what you can find: show what you found as a short statement and ask them to confirm or correct it ("Your site says you sell to dental clinics; is that the audience?"). It counts once they confirm.
- Ask one round at a time, three to six short questions, and wait for the answers.
- Give every question an easy way out: a short answer, "not sure", or "pick for me". "Pick for me" means you choose a default and say which. Only the person can say it; you never assume it.
- Only ask questions whose answer changes a decision. Never ask for something the skill should decide itself (the type scale, the exact colors).
- After each round, write the answers into `design-brief.json` in the project (fields below). In chat-only hosts with no files, post the checklist with what is answered so far after each round, so it stays in the conversation and nothing is forgotten.

## Round 1: what and for whom

1. What are we making? A landing page, a SaaS or product site, a personal portfolio, a web app screen, a dashboard, a component, a poster or social graphic, a redesign of something that exists (which of these is it?), or something else.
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
5. Anything else it must handle: forms, dialogs, data tables, a diagram, illustration, an interactive graphic (a visual effect that reacts to the cursor or scroll: light, glass, liquid, depth), a live demo of the product itself that people can click, comparing live prototypes, shadcn components, screens for an AI product (chat, agent runs, approvals), a video, a Lottie animation to play, an animated GIF, or a drawn 2D canvas?
6. Languages, accessibility needs, deadline, or other limits?

Skip a question only when the person has already answered it, or when you found the answer and they confirmed it. Most briefs need two or three rounds.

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
  "needs": ["forms", "dialogs", "data-tables", "diagram", "illustration", "interactive-graphics", "product-demo", "mood-images", "prototype-variants", "components-shadcn", "design-system", "ai-product-ui", "video", "lottie", "gif", "canvas-graphics"],
  "host": "claude-code | claude-ai | codex",
  "sources": { "deliverable": "user", "subject": "user", "audience": "confirmed", "theme": "pick-for-me" },
  "languages": "",
  "constraints": "",
  "deadline": ""
}
```

`host` is where the person runs the agent; fill it from what you can see (a terminal and file tools mean Claude Code) rather than asking.

Use only the values shown above. The router stops with exit code 1 on one it does not know and lists the ones it accepts. For a redesign, put the kind of page in `deliverable` and set `isRedesign` to `true`; use `redesign` only when it is none of the other kinds.

## Pick the skills and draft the prompt

When the check passes, run the router (it lives in this skill's folder; run it from the project so the brief path resolves). It runs the same check itself and stops with exit code 4 if any answer is missing:

```
node <skill-folder>/scripts/route-skills.mjs design-brief.json --prompt-out design-prompt.md
```

It reads `scripts/skill-catalog.json` (the machine copy of references/skill-library.md), scores every repository against the answers, and prints:

- **Core set:** the eight skills the owner installs for every brief (Anthropic's frontend-design, Astryx, Hallmark, 21st.dev, Hairline, Unslop, GSAP, break-ui), each with when to apply it and what it needs, plus three pages that are studied for every brief and cannot be installed: Godly (godly.design) and Inspora (inspora.design), browsed before any design direction, and Kitchen UI (dqnamo.com/lab). All eight install; only Anthropic's frontend-design is read on every brief, and the rest are read when the brief or a step calls for them.
- **The tool for interactive graphics:** Unicorn Studio, with its setup steps when the brief asks for an interactive graphic. It runs in the person's own account. A live demo of the product's own interface (`product-demo`) is not a Unicorn Studio scene: it is built in the page's own code, so it needs no account.
- **Skills to install for this brief:** up to three more repositories, each with the reason it fits, its license and audit date, and the exact install steps for the host. At most one per group, so two skills that do the same job (two direction workflows, two slop reviews) never both go in.
- **Libraries for this brief:** code the project adds as a dependency (for example Lottie Web to play a Lottie file, gifenc for an animated GIF, Motion Canvas for a video), each with its licence and an install command pinned to the version that was checked. These are not skills and are never installed as skills; add one only after the person says yes. If the project already uses an animation library (Motion, Anime.js, Shifty, TweenJS), it keeps that one instead of adding GSAP beside it.
- **Other skills you can add:** every other installable skill in the library, one line each on what it does. Show this list at the install step; any the person picks go in with `--add id,id` and get their install steps.
- **Read for patterns only:** design-system code and repositories without a confirmed license. These are never installed.
- **Considered, not picked:** what scored too low, so the person can ask for one anyway.
- **The design prompt:** written to `design-prompt.md`, built from the answers, the picked skills, and this skill's workflow.

If Node is not available, apply the same logic by hand from the picking table in references/skill-library.md.

## Install, with the person's yes

Installing a skill adds someone else's instructions to the person's agent, so it always waits for their yes. Show the whole list in this order: the core set, the picks for this brief (name, repository, license, why it fits), then the other skills they can add, one line each. Ask once: install these, and add any others? Run the router again with `--add` for the ones they pick, then install the full list after their yes. Repositories marked read-only are never offered for install. Installing the core set's own tools (the Astryx CLI, a 21st.dev sign-in, the GSAP package) is a separate step: say what each needs and ask before doing it.

Connecting Unicorn Studio is its own yes too, and only when the brief wants an interactive graphic. Tell them what it costs and that they sign in themselves, in their own browser (references/motion-and-graphics.md section 3). Never ask for a password or a key in the chat.

- **Claude Code (terminal or desktop):** after the yes, run the printed commands, for example `npx skills@1.12.2 add greensock/gsap-skills#aed9cfd3277740755f6bfc1155c7aa645403b760 --skill gsap-scrolltrigger -a claude-code`. Each command names the installer version and the exact commit that was checked, so a later change upstream never reaches the person unread. They install into the project's `.claude/skills/`; add `--global` to the router (or `-g` to each command) to install for every project. If a new skill does not show up, start a new session.
- **Codex:** the router prints `git clone`, a checkout of the checked commit, and copy commands into `~/.agents/skills/`.
- **claude.ai:** a skill cannot install other skills from inside a chat. Give the person the printed steps (download the checked commit as a ZIP, zip each skill folder, upload it in Settings under Skills) and carry on: step 3 of SKILL.md can still read the skill straight from GitHub, so the design does not wait on the upload.
- If they say no, or an install fails, carry on the same way: read the skill from its repository in step 3. Installation helps later sessions; it is not needed for this one.

Never install a repository marked read-only, never run a repository's own scripts, and never install anything the router did not list without asking.

## Then design

Show the drafted prompt in full and ask whether anything is wrong or missing. Apply their corrections to `design-brief.json`, run the router again if a routing answer changed, and then follow `design-prompt.md` from step 1 of SKILL.md. Step 3 audits the installed skills and writes their method into the plan.
