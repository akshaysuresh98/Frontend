# Visual Quality Review

A review should help decide what to fix next. It separates release-blocking usability issues from craft and from matters of taste, and it is done on the rendered page, not the code.

## Hard stops

Resolve these before calling the interface ready:

- A primary action is broken, misleading, or has no meaningful outcome.
- Content, controls, or navigation are unreachable by keyboard or hidden behind an inaccessible state.
- Focus is missing or cannot be followed, or keyboard focus gets trapped outside a modal.
- A control has no accessible name, a field has no label, or essential content or an action is only reachable on hover.
- A focused control is hidden under a sticky header or overlay, a target is smaller than 24 by 24 px, or a drag has no single-pointer or keyboard alternative.
- Paste is blocked in a field, or the page throws console errors or shows broken images.
- The page blocks zoom, or at 200 percent zoom content is cut off or needs horizontal scrolling.
- Text or important states cannot be read at common viewport sizes, zoom levels, or supported themes (body text below 4.5:1 contrast, readable text below 14 px).
- A narrow layout clips, overlaps, or requires unintended horizontal scrolling.
- A form loses user input on error, falsely reports success, or shows an error that does not say how to fix it.
- A loading, empty, or error state is missing, so the page shows a blank panel or a raw error.
- Motion prevents operation, ignores reduced-motion preferences, or hides essential information. This includes text that stays invisible because its reveal never ran, and a live graphic that keeps moving with no way to pause it.
- A redesign silently removes required content, routes, handlers, or meaningful states.
- A visual introduces invented claims, metrics, customer names, or product capabilities.
- A reflex pattern (references/taste-rules.md) ships without a written reason.
- The work is described as finished without a rendered check, or without saying that no rendered check was possible.

## Render protocol

Paths below are relative to this skill's folder; from a project, run them as `node <skill-folder>/scripts/...`.

1. Run `node scripts/slop-scan.mjs <files>`. Fix floor findings; remove or justify reflex findings.
2. Render at about 1440, 768, and 390 px: the first screen and the full page. Prefer `node scripts/render.mjs <url-or-file> --out ./design-review` (it waits for the network and the fonts, then scrolls through the page once so lazy images and scroll reveals are in the picture); otherwise use the agent's browser or screenshot tool, and do the same before capturing. When anything on the page animates, run it again with `--motion` and look at each stop on the way down. Also capture the important states: the primary action's result, an error, an empty state, a loading state, an open menu or dialog, a filled form.
   - **Before calling a page responsive,** render it with `--widths sweep` (11 widths from 320 to 1920). Three widths miss the breaks in between: a two-column hero just above its breakpoint, a phone at 320 or 414, a wide screen at 1920. Then resize the open page both ways with a `{"resize": [390, 844]}` step, wide to narrow and narrow to wide: a scroll effect or layout that a script set up once for the first width often breaks when the window changes. In GSAP, set width-dependent effects up with `gsap.matchMedia()` so they undo and redo on resize; never read the width once at load.
   - **States that need a click or a scroll** get their own picture with `--steps steps.json`: a list of `click`, `hover`, `press`, `scroll`, `resize`, `wait` and `shot` steps (the script's header lists the forms). A click that something else covers is reported as one a person could not make. Use it for menus, dialogs, a demo people tap, and each state of a pinned section, for example `[{"scroll": "#sizes", "offset": 0}, {"shot": "pinned-1"}, {"scroll": "#sizes", "offset": 600}, {"shot": "pinned-2"}]`.
   - **A full-page picture of a pinned or scroll-driven section** shows it as a long blank gap, because the space the pin scrolls through is drawn empty when the whole page is captured at once. That gap is not there while scrolling, so it is not a fault: judge the section from the `--steps` or `--motion` pictures, and do not report the gap. The report says when the page has one.
3. Stress the page once per page type, as references/accessibility-and-states.md section 10 describes: 200 percent zoom, text 30 to 40 percent longer, a very long word, empty and very large data, and a keyboard-only pass through every control (Tab, Enter, Space, Escape). Fill it with realistic content, not lorem ipsum. For screens that show data, run break-ui (in the core set) here: it builds the worst-case dataset, puts it behind a development-only Demo data / Worst case switch, and lists every break with its fix (SKILL.md step 9).
4. Read the render report for overflow, small text, missing fonts, low contrast, text over images, canvases or gradients (check those by eye), text still invisible after scrolling, anything that keeps moving with reduced motion on, controls under 24 px, images without a size, console errors and failed requests, and whether the heading and action fit the first screen. These are prompts, not verdicts. Render once more with `--scheme dark` when the page supports a dark theme.
5. Look at every screenshot yourself before scoring. Check that the fonts in the screenshot are the intended ones; a silent fallback changes the whole design.
6. For redesigns, put the before and after screenshots side by side.
7. Check the details a screenshot hides: the finish kit in references/interaction-craft.md section 8, and motion played slowly (section 2).

## Rubric

Score each from 1 to 5 on the rendered screenshots (and, for interaction feel, the captured states and the keyboard pass). Write one sentence of evidence per score.

| Axis | 5 looks like | 1 looks like |
| --- | --- | --- |
| First-screen clarity | In five seconds a stranger knows what it is, who it is for, and what to do. | The first screen could be any product. |
| Hierarchy | One focal point per screen; the eye moves in the intended order; squint test passes. | Several elements compete; everything is medium. |
| Distinctiveness | Survives the name-swap test; the direction comes from the subject. | Matches a reflex look; a competitor's name would fit. |
| Typography | One clear scale, 6 to 8 sizes, good measure and leading, confident display. | Many sizes, labels everywhere, weak or shouting headings. |
| Space and alignment | One spacing scale, clear groups, a strong alignment edge, varied section rhythm. | Uneven gaps, everything evenly spaced, drifting edges. |
| Color discipline | Accent used for action and one highlight; contrast passes; works in greyscale. | Accent everywhere or nowhere; low-contrast grey text. |
| Responsive composition | Phone layout is recomposed; first screen still holds claim, proof, action. | Desktop layout squeezed; proof unreadable on phone. |
| Finish | Line breaks, icons, states, alignment, and loading all look intended. | Orphans, clipped text, misaligned edges, placeholder states. |
| Interaction feel | Captured states (hover, focus, pressed, loading, error, empty) look designed; feedback is immediate; motion is quick, purposeful, and respects reduced motion. | States left at browser defaults or missing; slow or decorative motion; actions with no visible answer. |

Pass: no P0 or P1 findings and every axis at 4 or more. Distinctiveness and first-screen clarity at 3 or less mean the direction needs rework, not polish.

## The fresh critic

A designer reviewing their own work sees what they meant, not what is there. When sub-agents are available, give a fresh one:

- the brief and the design plan;
- the screenshots (paths or images), and nothing else: no code, no reasoning, no earlier scores.

Ask it to score the rubric with evidence, list any hard stops it can see, name the reflex patterns it recognises, and give the three changes that would most improve the page, most important first. Ask it also to walk the page as five people in turn, a line each: a first-time visitor who does not know the product, an impatient expert who wants the fastest path, someone using a keyboard or screen reader, someone on a phone with one hand and half their attention, and a tester who types the longest name and the largest number they can. Treat its scores as the score of record. Without sub-agents, do the critique yourself after re-reading the brief, looking only at the screenshots.

## Iteration

- Fix the top three findings per round, render again, and re-score.
- Stop after the pass condition is met or after three rounds. A fourth round means the direction is wrong; return to the design plan.
- Change one high-impact thing at a time when the cause of a problem is unclear.

## Craft review

After hard stops, also review:

1. **Purpose:** Is the page about the real task and audience?
2. **Recognition:** Could this direction belong to this specific product? Which evidence makes it recognizable?
3. **Hierarchy:** Can a person find the primary information and next action quickly?
4. **Coherence:** Do type, color, spacing, geometry, imagery, and motion support one idea?
5. **Specificity:** Are the words, data, and visual details concrete and credible?
6. **Restraint:** Does each effect clarify something, or is it taking attention from the work? Remove one more thing before calling it done.
7. **Responsive fit:** Does the design adapt its composition and density rather than merely shrink?
8. **Interaction feedback:** Does every action show a clear response and a way to recover?
9. **Finish:** Are alignment, line breaks, icons, states, transitions, and asset loading intentional?

## Polish order

When the pass condition is met and there is time left, polish in this order, and stop before a later step disturbs an earlier one:

1. Anything still broken, and anything that blocks keyboard, screen-reader, or zoom use.
2. Missing states: loading, empty, error, success, disabled, overflow.
3. Flow and hierarchy, and drift from the design system (one-off colors, sizes, spacing).
4. Visual and motion consistency: icons, radii, shadows, timing.
5. Code and asset cleanup: unused fonts and weights, oversized images, dead styles.

## Review levels

- **P0 — stop:** broken task path, inaccessible core operation, data loss, false confirmation, or severe overflow.
- **P1 — fix for this delivery:** a major hierarchy, responsive, contrast, content, or state problem; a reflex pattern without a reason; a first screen that fails the five-second test.
- **P2 — craft improvement:** an inconsistency or detail that weakens the direction but does not block use.
- **P3 — preference:** a subjective option without clear impact on the user's task.

For each finding, state where it occurs, what the user experiences, and the smallest useful correction. Do not report a preference as a defect.

## Render on GitHub, after a yes

When no browser here can open the page, GitHub's own machines can: they have Chrome. Offer it once, before the code checks below, and only where the person has a GitHub repo you can push to. Do nothing on GitHub until they say yes.

1. **Ask in one line, naming the repo and whether it is public.** For example: "Should I render the page on GitHub, on a temporary branch in your public repo owner/site? Anyone can read a public repo's branches, so the page is visible until the branch is deleted." A private or client page, or anything not yet announced, goes only in a private repo; if they have none, say so and skip this. On a private repo the run uses a few minutes of the account's included GitHub Actions time.
2. **Make a temporary branch** named `design-render-<page>` from the default branch, and change nothing else: never main, never a pull request. On it put the page and what it loads under `.design-review/page/` (entry file `index.html`), a copy of `scripts/render.mjs` at `.design-review/render.mjs`, an optional `.design-review/steps.json`, and `scripts/render-on-github.yml` at `.github/workflows/render-on-github.yml`. The page must be made-up or already cleared to show; no keys or secrets.
3. **Push and wait for the run** (two or three minutes). It renders the width sweep still, and 1440 and 390 moving, with the steps if there are any, then commits the pictures to the same branch. Pull the branch and read `.design-review/shots/` and both reports. Downloading the run's artifacts is blocked in some environments, which is why the pictures come back as a commit.
4. **Look at every picture and score** as in the render protocol. This counts as a rendered check. To check fixes, push the changed page to the same branch and the run repeats.
5. **Delete the branch when you are done,** with `git push origin --delete <branch>`. GitHub may refuse the agent's delete: some access tokens can push but not delete. Then the clean-up is the person's: tell them in one line which branch it is and how, either the bin icon beside it on the repo's Branches page or `git push origin --delete <branch>`, and that on a public repo the page stays readable until they do.

## When nothing can render

Say so plainly. Run the static scan, review the code against references/taste-rules.md, avoid effects you cannot predict, and hand off as "built, not visually checked" with the command or steps the user can run to see it (for example `node scripts/render.mjs path/to/page.html` on a machine with Chrome and Playwright). Never report a visual check as passed when it did not happen.

Try every real browser first: `render.mjs`, the agent's own browser or screenshot tool, any preview the environment offers, and, after the person's yes, GitHub (the section above). A hosted page that the agent's browser refuses (a private page, a blocked site) counts as not rendered.

Do not judge layout from an HTML-to-PDF or print renderer (WeasyPrint, wkhtmltopdf, a PDF export). They run no JavaScript and draw CSS grid, `gap`, `clamp()`, `color-mix()`, sticky headers and dialogs wrongly or not at all, so their pictures show faults the page does not have and hide ones it does. Use one only to look at type, colour and copy, and say so.

In place of the rendered check, do these checks on the code and report each one:

1. **Contrast:** work out the ratio for every text and background token pair in each theme (light and dark), and for text on any coloured panel. Body text at 4.5:1 or more.
2. **Targets:** every link, button and field is at least 44 by 44 px by its CSS (height, padding and line height added up).
3. **Narrow screens:** every grid and flex child that holds text has `min-width: 0`; no fixed width, `100vw` or long unbroken string can push past 320 px; each breakpoint says what moves where; buttons and nav links that must stay on one line have `white-space: nowrap`.
4. **States:** focus is visible (`:focus-visible`), hover and pressed states exist, the reduced-motion block turns animation off, and any content drawn by script has a version that still makes sense before the script runs.
5. **Type and space:** sizes are in `rem`, the scan's type-scale and radius counts are within the limits, and line lengths are set in `ch`.
6. **Short windows and a missing font:** add up the header, headline, sentence and button of the first screen for a phone with its bars showing (375 by 550): does the button still fit? A headline sized to fit one typeface needs a smaller size or a matched fallback until that font has loaded.

Then ask the person for a look of their own, once, in one short message: open the page on their phone and on a computer, and send screenshots of the first screen, the whole page as they scroll, and the main interaction before and after they use it (for example a menu open, a form sent, a demo ticked). Say which widths matter and that a quick look is enough. When the screenshots come, treat them as the rendered check: look at every one, score the rubric from them, fix, and ask for a second look only if the fixes changed the layout. Until they come, hand off as below, and say the page waits for their look.

Then score only what the code can show. Give a provisional score, clearly labelled as not the score of record, and mark responsive composition, finish and interaction feel as "not seen". Do not call the page passed. In the hand-off, name what could not be checked and give the exact command or steps that render it on the person's own computer.
