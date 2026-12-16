---
name: frontend-design
description: Designs, implements, redesigns, or reviews web interfaces with a deliberate visual direction, usable interactions, and browser-based visual quality checks. Use for pages, components, product interfaces, dashboards, diagrams, illustrations, and frontend polish.
license: GPL-3.0-only
---

# Frontend Design

Use this skill when a task includes designing or changing a web interface, interaction, diagram, or illustration. Produce a distinctive, usable result that fits the product and the existing codebase.

## Workflow

### 1. Read the brief and the project

Inspect the relevant source files, routes, design tokens, components, assets, and project guidance before proposing changes. Identify the user's goal, audience, key task, known constraints, and the success signal. Reuse an existing design system when one is present.

If a consequential fact is missing, ask one focused question. For reversible details, make a reasonable assumption and keep it visible. Never invent product facts, data, customer proof, or functionality.

### 2. Audit before changing an existing interface

Record the current content, routes, links, form fields, event handlers, keyboard behavior, and important states. Preserve them unless the user asked to change them. Prefer repairing the existing structure over rebuilding the whole product.

### 3. Choose an art direction

Write a short direction before implementation: the idea, what makes it specific to this product, and two or three visible design commitments. Ground it in the product's subject, audience, material, setting, or workflow. Make the direction visible through type, composition, density, color, imagery, and detail.

Do not reach for the same polished SaaS layout by habit. Question repeated card grids, centered hero copy, familiar gradient treatments, generic stock imagery, and identical section rhythms. They are not banned; use them when they serve the brief and give them a clear reason.

### 4. Shape content and visual communication

Organize the page around the user's decision or task. Use real product language and meaningful labels. Make the strongest evidence easy to see. Choose a diagram, chart, illustration, screenshot, or plain text according to what will explain the idea most clearly. Give visuals useful labels, relationships, scale, and accessible text alternatives.

### 5. Engineer the design

Follow the project's stack, conventions, and dependencies. Use semantic HTML and the existing component and token systems. Create a small, coherent set of decisions for typography, color, spacing, layout, surfaces, and motion instead of styling each element independently.

Implement meaningful states, not just the resting screenshot. Include keyboard focus, pressed and disabled behavior, loading, empty, error, success, and validation states wherever the interface needs them. Keep touch targets, zoom, reduced motion, and narrow screens in view. Every visible control should do what its label promises.

### 6. Build and inspect in slices

Implement the primary task path first, render it, and inspect it before expanding secondary content. Use an available browser or screenshot tool at a wide viewport, a narrow viewport, and at least one important interaction state. Compare what is rendered with the brief and your direction.

If no browser or screenshot tool is available, inspect the code and state that visual verification was unavailable. Do not claim that a visual check passed.

### 7. Review and refine

Fix issues in this order: broken behavior or inaccessible controls; content and hierarchy; layout and responsive behavior; typography and visual system; motion and surface details. Read the complete review sequence in references/visual-qa.md. Fix findings that matter to the task, not every stylistic preference in isolation.

For a redesign, compare the result with the initial audit and confirm that required routes, content, and behavior still exist.

### 8. Hand off clearly

Summarize the design direction, key implementation choices, and checks performed. Name any remaining gaps, assumptions, or unverified browser behavior. Keep the report factual and concise.

## Task-specific emphasis

- **Landing pages:** make the offer, audience, evidence, and next step clear. Build the hero from the product's actual story; do not add a CTA simply to fill a template.
- **Dashboards:** favor scan order, meaningful comparisons, and actions that follow from the data. Use realistic data only when supplied or clearly marked as illustrative.
- **Components:** match the surrounding system and cover the full set of interaction and error states.
- **Diagrams and illustrations:** let the visual structure explain a real relationship or idea. Avoid decorative symbols that compete with the message.
- **Existing products:** preserve working content and behavior unless the request explicitly changes them.

For the full process, read references/design-methodology.md. For anti-slop and visual review, read references/visual-qa.md.
