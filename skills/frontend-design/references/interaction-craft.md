# Interaction Craft

The details that separate a page that looks designed from one that feels made by people who care: how it answers a click, how it moves, how it loads, how its text sets, and how it behaves on a real phone. Read this while building (step 7 onward) and during the polish pass. The interaction floor (labels, keyboard, focus, states, forms) is in references/accessibility-and-states.md; this file is the layer above it.

Each rule is a default. Break one when the brief gives a reason, and write the reason down.

## 1. Feedback and responsiveness

- Every press answers within about 100 ms: a pressed style, a state change, or a progress sign. Silence reads as broken.
- A button that starts work keeps its label, shows a progress mark beside it, and stops accepting presses until the work ends. Do not swap the label for a spinner; the person loses what they pressed.
- Do not flash a spinner or skeleton for fast work. Wait about 150 to 300 ms before showing one, and once shown keep it at least about 300 to 500 ms so it does not flicker.
- Skeletons match the shape of the content that replaces them, so nothing jumps when it arrives.
- Where a change is safe to assume, show it at once and reconcile later (an optimistic update). If the server refuses, put it back and say why, or offer Undo.
- Prefer Undo over a confirmation dialog for reversible actions. Confirm only what cannot be undone, and name what will be lost ("Delete 12 invoices").
- Put shareable view state in the URL: filters, tabs, sort, pagination, an open panel. Back and refresh should return the person to the same view.
- Navigation uses real links, so open-in-new-tab, middle click, and copy-link work. Buttons do things; links go places.
- If it looks clickable, the whole visible area is clickable. No dead gaps between an icon and its label, or around the edge of a card that has one main link.
- Hit areas: at least 24 by 24 px everywhere, at least 44 by 44 px on touch. Grow the hit area with padding or a pseudo-element rather than the visible icon.
- Every gesture (drag, swipe, pinch) has a plain alternative: a button, a menu item, or a key.

## 2. Motion engineering

Motion has a job: show where something came from, what changed, or what to look at. Decide the job first, then the numbers.

**How often will people see it?** Something used many times an hour (a keyboard shortcut, a command menu, list navigation) gets little or no animation. Occasional surfaces (dialogs, drawers, toasts) get standard motion. Rare moments (a first run, a finished milestone) can afford delight. Actions started from the keyboard should feel instant.

**Durations** (small and fast is the default):

| What | Duration |
| --- | --- |
| Press feedback, toggles, hover color | about 100 to 160 ms |
| Tooltips, small popovers | about 125 to 200 ms |
| Menus, selects, dropdowns | about 150 to 250 ms |
| Dialogs, drawers, sheets | about 200 to 400 ms (500 at most) |
| A one-off expressive moment on a marketing page | longer is fine if it never blocks reading or input |

**Easing:**

- Entering and leaving: ease-out (fast start, gentle stop). A strong one such as `cubic-bezier(0.23, 1, 0.32, 1)` feels more decisive than the built-in `ease-out`.
- Moving or morphing something already on screen: ease-in-out, for example `cubic-bezier(0.77, 0, 0.175, 1)`.
- Hover and color changes: plain `ease`. Constant motion (progress, marquee): `linear`.
- Avoid ease-in for interface motion. It spends its slow part exactly where the person is watching.
- Springs suit drag, momentum, and things that should feel physical. Keep bounce low (roughly 0.1 to 0.3) and out of professional, dense UI.

**Physical sense:**

- Grow things from where they come from: a menu from its button (`transform-origin` at the trigger), a drawer from its edge. Centered dialogs are the exception.
- Never scale from 0. Start around 0.95 with opacity 0 and arrive at 1.
- A pressed control can shrink slightly (about 0.97) on `:active`.
- Stagger a group entrance by about 30 to 80 ms per item, and never make people wait for the last item before they can act.
- Keep motion interruptible. CSS transitions retarget mid-flight; keyframe animations restart. Use transitions for anything a person can trigger repeatedly.

**Performance:**

- Animate `transform` and `opacity`. Avoid animating `width`, `height`, `top`, `left`, `margin`, or `padding`; they force layout on every frame. (`clip-path` reveals are a fair exception.)
- Never write `transition: all`; name the properties (`transition-all` in the scan).
- Use CSS for a change of state (hover, press, focus, open, close) and GSAP for everything beyond it: steps in order, scroll, split text, SVG, layout moves. Do not add a second animation library to a project that has one. How to use GSAP safely is in references/motion-and-graphics.md.
- Entry animations without JavaScript: `@starting-style`. Page-to-page continuity: the View Transitions API, with a plain fallback.
- Scroll-linked effects (GSAP's ScrollTrigger, or CSS `animation-timeline` for a simple one) only when the link to scroll is obvious, and never to hijack scrolling.

**Reduced motion:** under `prefers-reduced-motion: reduce`, keep the change of state and color, drop the travel, the parallax, the autoplay, and the scale. Reduced means gentler, not broken. A CSS media query does not stop a script or a canvas: GSAP and live graphics must check the setting in code. Gate hover-only movement behind `@media (hover: hover) and (pointer: fine)` so taps on phones do not leave things stuck mid-hover. Anything that moves for more than 5 seconds next to content needs a pause control.

**Review motion slowly.** Play it at 2 to 5 times its duration (the browser's animation panel can do this) to check origins, easing, and whether parts stay in sync. Look again with fresh eyes before shipping.

## 3. Type setting details

- Use real punctuation: curly quotes (“ ” ‘ ’), the ellipsis character (…), en dashes for ranges (9–5), and the multiplication sign for dimensions (1920×1080).
- Keep numbers with their units and short phrases together with a non-breaking space (`10&nbsp;MB`, `Step&nbsp;3`).
- Tabular figures wherever numbers are compared or update in place: tables, prices, timers, counters.
- Balance headings (`text-wrap: balance`) and avoid one-word last lines in paragraphs (`text-wrap: pretty`).
- Wrap brand names, code, and product terms in `translate="no"` so automatic translation does not mangle them.
- Anchor targets get `scroll-margin-top` equal to the sticky header's height, so a jump never hides the heading under the header.
- Fluid type mixes a fixed and a viewport part, for example `clamp(2.25rem, 1.2rem + 3.5vw, 4.5rem)`. Pure `vw` sizes ignore text zoom (`vw-only-type` in the scan).

## 4. Surfaces, depth, and alignment

- Nested corners are concentric: the inner radius equals the outer radius minus the gap between them.
- When a shadow is used, build it from two layers, a tight one for contact and a soft one for ambient light, tinted toward the surface hue. Pair it with a faint semi-transparent border so edges hold on any ground.
- Hover, pressed, and focus states have more contrast than the resting state, never less.
- Align to a grid, a baseline, or an optical center. Nudge by a pixel where geometry and perception disagree (a play icon in a circle, a capital letter beside an icon).
- Respect notches and rounded screens with `env(safe-area-inset-*)` on fixed bars.
- Scroll containers inside dialogs and drawers use `overscroll-behavior: contain`, so the page behind does not scroll.

## 5. Theme and the browser's own surfaces

- Declare `color-scheme` (light, dark, or both) so form controls, scrollbars, and the canvas match. Use `light-dark()` or a media query for paired tokens.
- Set `<meta name="theme-color">` to the page ground so the mobile browser bar belongs to the page.
- Style selection (`::selection`), the caret, `accent-color` for native checkboxes and radios, and the link underline offset. They are small, and people notice when they are left at browser defaults on a carefully designed page.
- Give a native `<select>` an explicit background and text color, or it can render unreadable in Windows dark mode.
- Check the page with `forced-colors: active` and `prefers-contrast: more`. Borders, focus, and icons must survive.

## 6. Forms that feel effortless

- Correct `type`, `inputmode`, `autocomplete`, and `name` on every field, so phones show the right keyboard and browsers can fill it.
- Inputs at 16 px or more on phones, which keeps iOS from zooming on focus. Never block pinch zoom to achieve the same thing.
- Never block paste (`paste-blocked` in the scan). Allow pasting a whole one-time code and use `autocomplete="one-time-code"`.
- Turn off spellcheck for emails, codes, and user names. Trim stray spaces from what people type.
- Enter submits a single-field form. In a text area, Enter makes a new line and Ctrl or Cmd plus Enter submits.
- Keep the submit button enabled until submission starts, then disable it and show progress. Validate after the field is left or on submit, not on every keystroke, and move focus to the first error.
- Warn before leaving a page with unsaved input.

## 7. Performance is part of the design

A beautiful page that arrives late or jumps around is not beautiful to the person waiting.

- Budgets at the 75th percentile of real visits: largest contentful paint 2.5 s or less, interaction to next paint 200 ms or less, cumulative layout shift 0.1 or less.
- Give every image and video a width and height or an `aspect-ratio` box (`img-no-size` in the scan). Load the hero image eagerly with `fetchpriority="high"`; lazy-load the rest.
- Serve modern image formats at the size they display. A full-bleed hero at 2x on a phone does not need a 4000 px file.
- Fonts: load only the weights and styles in use, subset them, preload the one or two the first screen needs, use `font-display: swap` with a fallback tuned by `size-adjust`, and prefer one variable font over many static files.
- Prefer a muted, looping `<video>` with a still poster over an animated GIF, and do not autoplay it under reduced motion.
- Long lists: virtualize, or use `content-visibility: auto`.
- Test on a throttled CPU and network, and in Safari, not only in a fast desktop Chrome.

## 8. The finish kit

Before hand-off, check the things that are invisible in a screenshot but visible to everyone who uses or shares the page:

- A specific `<title>` per page, a meta description, and an Open Graph image and title that look right when the link is shared.
- A favicon and an app icon that read at 16 px.
- A designed 404 and error page with a way back.
- Print styles for any page people will print (receipts, documents, itineraries).
- No console errors, no failed requests, no broken images (the render report lists these).
- Links work, external links are marked when they leave the site, and email and phone links open the right app.

## Sources

Read for this file in December 2026 and restated in this skill's own words: Vercel's Web Interface Guidelines (vercel.com/design/guidelines and the vercel-labs/web-interface-guidelines repository); Emil Kowalski's animation review standards (emilkowalski/skills) and his writing on interface animation; Anthropic's frontend-design skill; web.dev's Core Web Vitals thresholds; and WCAG 2.2 (target size, dragging movements, accessible authentication). Numbers are rounded starting points, not quotations.
