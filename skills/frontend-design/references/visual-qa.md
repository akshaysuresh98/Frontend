# Visual Quality Review

A review should help decide what to fix next. It should separate release-blocking usability issues from choices that are matters of taste.

## Hard stops

Resolve these before calling the interface ready:

- A primary action is broken, misleading, or has no meaningful outcome.
- Content, controls, or navigation are unreachable by keyboard or hidden behind an inaccessible state.
- Focus is missing or cannot be followed.
- Text or important states cannot be read at common viewport sizes, zoom levels, or supported themes.
- A narrow layout clips, overlaps, or requires unintended horizontal scrolling.
- A form loses user input on error or falsely reports success.
- Motion prevents operation, ignores reduced-motion preferences, or hides essential information.
- A redesign silently removes required content, routes, handlers, or meaningful states.
- A visual introduces invented claims, metrics, customer names, or product capabilities.

## Craft review

After hard stops, review:

1. **Purpose:** Is the page about the real task and audience?
2. **Recognition:** Could this direction belong to this specific product? Which evidence makes it recognizable?
3. **Hierarchy:** Can a person find the primary information and next action quickly?
4. **Coherence:** Do type, color, spacing, geometry, imagery, and motion support one idea?
5. **Specificity:** Are the words, data, and visual details concrete and credible?
6. **Restraint:** Does each effect clarify something, or is it taking attention from the work?
7. **Responsive fit:** Does the design adapt its composition and density rather than merely shrink?
8. **Interaction feedback:** Does every action show a clear response and a way to recover?
9. **Finish:** Are alignment, line breaks, icons, states, transitions, and asset loading intentional?

## Challenge common defaults

Look for habits that appear across unrelated products: repeated identical feature cards, a centered headline and two buttons on every hero, decorative gradient accents, arbitrary stats, generic stock imagery, tiny gray text, over-rounded surfaces, ornamental eyebrows above every heading, and motion added to every element.

These are prompts to investigate, not universal prohibitions. Keep a pattern when it supports the product and improves the experience. Change it when the only reason for keeping it is that it was the easiest default.

## Review levels

- **P0 — stop:** broken task path, inaccessible core operation, data loss, false confirmation, or severe overflow.
- **P1 — fix for this delivery:** a major hierarchy, responsive, contrast, content, or state problem.
- **P2 — craft improvement:** an inconsistency or detail that weakens the direction but does not block use.
- **P3 — preference:** a subjective option without clear impact on the user's task.

For each finding, state where it occurs, what the user experiences, and the smallest useful correction. Do not report a preference as a defect.

## Browser pass

When a browser is available:

- Inspect a wide desktop view and a narrow mobile view.
- Inspect a medium width when the layout changes substantially.
- Exercise the primary action with keyboard and pointer when possible.
- Check focus, loading, empty, error, and success states relevant to the page.
- Check the console or network only when available and useful.
- Capture before and after views for redesigns where the tool supports it.

State the exact checks completed. If browser access was not available, say that code-level review was performed without a rendered visual check.
