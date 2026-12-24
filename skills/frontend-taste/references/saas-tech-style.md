# Tech and SaaS House Style

The owner of this skill chose this style for tech, SaaS, developer-tool, data, and AI product sites. For those briefs it is the default direction family: plan within it unless the brief, the project's existing design system, or the user asks for something else. It is a family, not a template. Two products built with it should still look like two products.

Reviewed 2026-12-16 from five live sites: [Freckle](https://www.freckle.io/), [Unify](https://www.unifygtm.com/), [Parallel](https://parallel.ai/), [Floqer](https://floqer.com/), and [Standout](https://standout.work/). Take the principles below, never their names, copy, colors, assets, or composition.

## What the reference sites share

- **Freckle:** a framed centre column with hairline sides and a quiet dot grid outside it; the app window shown on a vivid gradient panel; sections split by hairlines rather than bands; gradient art panels behind each UI card; a dark gradient band to close.
- **Unify:** a huge editorial headline on a light ground, a full-width atmospheric image with a real prompt box on it, tabs by role, and plain numbers.
- **Parallel:** a framed column; monospace uppercase navigation and buttons with keyboard-shortcut hints; one hot accent; a sky photo panel holding a tabbed prompt card; a human/machine view toggle; a "copy onboarding prompt" button; a with-and-without comparison and a benchmark chart.
- **Floqer:** a light grey ground, a plain grotesque headline, a black square button, numbered sections for the real product areas, bullets that open on a bold lead, a numbered security grid, and buttons for the agents it works in.
- **Standout:** a framed card layout, a two-tone serif headline, one dark pill button, the story told as small real UI cards, numbered steps, and with-and-without tabs.

Together they say one thing: **the product is the picture.** Real interface, shown at a readable size, on a confident but quiet frame.

## The parts

Use the parts the product has real material for. Each part names the reflex ids it usually needs a reason for (see references/taste-rules.md).

1. **Frame.** A centre column (about 1120 to 1280 px) on a slightly darker ground, with hairline left and right edges. Outside the column, a faint dot or line grid. Sections inside are divided by full-width hairlines, not by alternating bands. Radius small and consistent (4 to 10 px).
2. **Announcement bar (optional).** One line of real news or an honest status, such as "Version 0.1 runs locally; the hosted version is in progress." Never a fake launch or discount.
3. **Header.** Logo, three or four links, one primary button. Sticky with a hairline under it.
4. **Hero.**
   - Headline: one confident grotesque at 56 to 88 px, tight leading; or a display serif when the product's world is editorial. One idea, readable in a glance.
   - Subhead: one or two sentences that say what happens, for whom.
   - Actions: one primary button, plus one ghost button or a copy button (for example "Copy setup command" or "Copy onboarding prompt") for developer and agent products.
   - Surface chips: where the product runs (for example Claude Code, ChatGPT, Codex, terminal, Slack, API). Mark planned surfaces as planned.
5. **Hero stage: one product window on an atmospheric panel.** The single proof. A real or honestly labeled app window, terminal, chat, or prompt card, sitting on a vivid gradient, photo, or sky panel that fills the column width. Add tabs (three to five) only when they switch between real moments of the product. Caption sample data as sample data. (`purple-blue-gradient` when the panel uses that pairing)
6. **Numbered sections for the real sequence.** "01 Signals, 02 Score, 03 Approve" only when the product truly runs in that order. Each row: short text on one side, a small real UI card on a tinted panel on the other. Bullets open with a bold lead word and say what happens. (`numbered-markers`)
7. **With and without.** A side-by-side, toggle, or tabs that show the same task done without the product and with it. Use real outputs or label them as illustrative.
8. **Built for agents (for agent-native or developer products).** The tools, commands, or API in monospace, a copyable setup block, and the surfaces it runs in. (`mono-labels` if mono reaches labels)
9. **Hairline grid for trust, limits, or security.** Four to six cells, each a short bold claim plus one line of proof. Include what the product does not do when that builds trust.
10. **Pricing or the commercial model.** Real rules and real numbers, or "to be set" while prices are a draft. A worked example beats a rate card.
11. **Closing band.** One dark band with a gradient glow, one line, one button. The only dark band on the page.
12. **Footer.** Small, plain, honest.

## Tokens

- **Ground and surfaces:** a light neutral ground (#EEEEEA to #F2F2EF range), a lighter frame, white cards, hairlines one step darker than the ground. Neutral grey, not cream; if the ground drifts warm, it needs a `cream-paper` reason.
- **Ink:** near-black text is common in this family because pure black looks harsh on the light grey ground; state it as a reason. (`tinted-black`)
- **Accent:** one saturated colour, used on the primary action, the live state, and the hero panel. Where the product has two kinds of data (for example inbound and outbound, read and write), two data colours with a clear job each are fine; keep everything else neutral. An orange or red accent needs a `terracotta-accent` or `acid-accent` reason that ties it to the product.
- **Type:** one grotesque for everything, or a grotesque plus a monospace for code, commands, tool names, keyboard hints, and controls. Avoid the reflex faces unless the reason is specific; good fits include Host Grotesk, Hanken Grotesk, Public Sans, Schibsted Grotesk, Onest, Figtree, Martian Mono, Red Hat Mono, Fragment Mono. Check weights and the scripts the audience needs.
- **Scale:** 6 to 8 sizes, for example 14, 16, 20, 24, 32, 44, 64, 80.
- **Dark mode:** supported with `light-dark()` or a media query; the hero panel and closing band keep their colour.

## Reasons you can cite

When a page in this style uses one of these reflex patterns for the reason given, copy the reason into the source as `design-reason: <id>: <reason>`, edited to name the product.

- `numbered-markers`: the sections follow the product's real run order, and the numbers match the steps a user takes.
- `mono-labels`: the product is used through commands and tool names, so monospace marks what a user types or an agent calls.
- `tinted-black`: near-black ink sits on a light grey ground where pure black would glare; it is the ink colour, not decoration.
- `purple-blue-gradient`: the hero panel is the one atmospheric surface that frames the real product window; the gradient appears there and in the closing band only.
- `terracotta-accent` or `acid-accent`: the accent marks one data kind or the live state, and appears nowhere decorative.

A reason that does not match the page is not a reason. If the numbers are not a real sequence, remove them.

## Honesty rules

- No logo walls, customer quotes, case studies, usage numbers, or benchmarks unless they exist and the user supplied them. Skip the section rather than fake it.
- Label sample data, scripted chats, and illustrative wording on the page, in a caption near them.
- Mark planned surfaces, integrations, and features as planned.
- A waitlist or early-access button that collects nothing says so when pressed, or links to a real form.
- Prices that are not final read "to be set".

## When not to use it

Consumer brands, retail, food, fashion, hospitality, culture, government, and any project with its own design system. A tech product whose audience or subject calls for a different world (for example a children's coding tool) can borrow the frame and the product-as-picture habit, but should choose its own type and colour.

## Check before calling it done

- The first screen shows one product window, readable at 390 px wide.
- Only one dark band on the page.
- One accent, or two data colours with named jobs.
- Every number on the page is real or labeled.
- The page still reads as this product with the logo removed.
