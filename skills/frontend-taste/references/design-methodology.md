# Design Methodology

A practical sequence for turning a product brief into a designed and working interface. The sequence keeps design decisions connected to user intent and implementation evidence.

## 1. Establish the design problem

Before choosing a visual style, identify:

- **Audience:** who is using this and what they already know.
- **Job:** what the person is trying to do, decide, understand, or feel.
- **Context:** where and how the interface is used, including device, time pressure, frequency, and consequences of error.
- **Evidence:** real copy, product data, screenshots, assets, customer proof, and system behavior that can support the design.
- **Constraints:** the existing stack, design system, accessibility needs, performance budget, brand rules, and timeline.

Read the project first. A repository's components, tokens, routes, content, and previous decisions are part of the brief. Do not replace a working design system just to satisfy a fresh-start aesthetic.

When something material is unknown, ask about it if the answer changes the design. Otherwise make a small, reversible assumption and disclose it.

## 2. Write a direction with a point of view

Look first: browse Godly and study three references (step 4 of SKILL.md) before writing any direction, and work from the principles you noted, not from the looks.

A direction is a short argument for why this interface should look and behave a certain way. Name the central idea, what product evidence supports it, and how the idea will appear on screen.

Useful directions connect to something particular: a working environment, physical material, professional vernacular, product data, cultural reference, or recognizable user workflow. Broad mood words such as “modern,” “premium,” or “clean” need translation into observable choices.

Capture two or three commitments, for example:

- A condensed display face and narrow column grid make the page read like an operations bulletin.
- Real map traces and location labels carry the visual interest; interface chrome stays quiet.
- Short, interruptible transitions reveal the relationship between a control and the panel it opens.

The example choices are not defaults. Choose commitments that belong to the product. One or two well-supported visual gestures are usually stronger than many unrelated effects.

Sketch three quite different directions in a line each before settling on one; the first idea is usually the most common one. Then check the chosen direction against the reflex list in taste-rules.md and ask of each axis whether you would have produced it for any similar product. Revise what fails, and write a reason for any reflex pattern you keep.

## 3. Design the information before decorating it

Map the content to the user's decision path. Decide what needs to be seen first, what supports it, and what can wait. Use concise language, informative labels, and the real units or states people work with.

A useful content plan may include:

- The primary promise or task.
- The information that proves or enables it.
- The action the person should take next.
- Required supporting detail and recovery paths.
- Content for empty, loading, error, and success states.

For abstract ideas, choose a visual form that makes relationships legible. Use diagrams for sequences, dependencies, layers, ownership, and systems. Use charts for quantitative comparisons and change over time. Use illustrations for atmosphere, explanation, or recognition. Use a screenshot when the real product interaction is the evidence. Provide titles, labels, legends, and text equivalents when meaning depends on color, shape, or spatial position.

## 4. Translate the direction into a small design system

Make decisions as a related set rather than as isolated CSS tweaks. Write them as tokens before building: 4 to 6 named colors, one or two typefaces with a type scale, one spacing scale, and two or three radius values. The numeric defaults for each are in taste-rules.md.

### Typography

Choose type for role, reading conditions, language support, and the product's character. Establish a readable hierarchy for display, section headings, body, labels, and data. Use one or two families unless a stronger reason exists. Check line length, weight, line height, wrapping, and font loading.

### Color

Assign colors by job: text, surface, border, accent, status, and data series. Keep meaning consistent. Check foreground and background pairs for contrast and make sure information does not rely on color alone. Test colors in the actual theme and state combinations.

### Layout and spacing

Choose the content width, grid, alignment logic, density, and spacing rhythm according to the information. Let important elements have space when that improves focus; use denser layouts where users compare or scan many items. Avoid applying one card size or section rhythm everywhere.

### Shape, texture, and surfaces

Use borders, radius, depth, and texture to communicate hierarchy and material. Use them with restraint and consistency. Flat, layered, tactile, or high-contrast surfaces can all fit when the concept supports them.

### Imagery and data

Prefer specific, credible assets over generic filler. Respect licenses and attribution. For product images, demonstrate a real task or a plausible, clearly identified illustration. For charts, preserve scale and units, choose an appropriate encoding, and use a label or annotation to state the takeaway.

### Motion

Decide what moves, why it moves, and when it should stop. Motion can show causality, state change, direction, or focus. Keep transitions responsive, interruptible, and compatible with reduced-motion preferences. Avoid motion that delays the task or gives decorative elements more attention than content. Which tool to use, and how, is in motion-and-graphics.md.

## 5. Engineer behavior with the visual system

Treat interaction behavior as part of design, not a final implementation detail.

For each control, define its purpose, input method, feedback, next state, and recovery. Cover keyboard and pointer access. Make focus visible. Keep forms specific: identify required data, validate close to the field, preserve entered work after errors, and confirm what happened after submission.

Build the real behavior that the interface promises. If a backend action cannot be implemented in scope, make the unavailable state clear rather than presenting a fake success.

Follow the project architecture and use existing components first. Introduce a new dependency only when it solves a real need and fits the project's constraints.

## 6. Iterate from the rendered result

Rendering is required, not a nice-to-have: build the first screen alone, render it, critique it, and only then build the rest. Follow the render protocol and rubric in visual-qa.md, for up to three rounds.

A screenshot is evidence about the current build, not proof of quality. Inspect the page at realistic widths and states. Look for layout drift, clipping, hierarchy that disappears, text that wraps poorly, controls that become hard to reach, and imagery that fails to load or explain itself.

Change one high-impact part at a time. Re-render after each substantial change. Check the primary action and at least one failure or alternate state. For existing interfaces, confirm that the redesign preserved the content and wiring recorded in the audit.

Prefer screenshots and interaction checks over confident guesses from source alone. Record which viewports and paths were checked. When no render path exists, say so, keep unpredictable effects out, and do not call the work finished.

## 7. Keep evidence with decisions

For small changes, the direction and handoff can live in the task summary. For a project-wide system or repeated work, record durable choices in a short DESIGN.md or equivalent project document. Include only decisions future contributors need: direction, tokens, component rules, motion behavior, and accessibility requirements.

Do not create a second design system document that conflicts with an existing source of truth. Update the existing one or explain the conflict.
