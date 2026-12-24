# Taste Rules

Concrete rules for the visual system, with numbers and examples. They are defaults that a good designer follows unless the brief gives a reason not to. When you break one, write the reason down. A broken rule with a reason is a choice; without one it is drift.

## 1. The reflex list

Generated pages currently collapse into a few looks, whatever the subject. Each item below is legitimate for some brief, which is why none is banned. But each is a default, not a choice, so each needs a written reason before it ships (in the plan and as a `design-reason: <id>: <reason>` comment that `scripts/slop-scan.mjs` reads). If the brief itself asks for one of these looks, the brief wins. A house style the user chose, such as references/saas-tech-style.md for tech and SaaS sites, counts as the brief: its ready reasons can be cited, edited to name the product, but only where they are true for the page.

**Whole looks**

- **Warm paper:** a cream or off-white ground (around #F4F1EA to #F5F1E8) with a high-contrast display serif and a warm clay, terracotta, or marigold accent. Currently the most common "tasteful" generated look. (`cream-paper`, `terracotta-accent`)
- **Dark plus one neon:** near-black ground with one acid-green, electric-blue, or vermilion accent. (`acid-accent`)
- **Broadsheet:** hairline rules, zero radius, dense newspaper columns, small caps everywhere.
- **Card kit:** content cut into identical rounded cards, one radius on everything, the same faint grey shadow under each, gradient washes as decoration. (`soft-shadow-everywhere`, `purple-blue-gradient`)

**Template chrome** (appears on any page, any subject)

- A tracked all-caps label above every heading, often in a monospace face. (`caps-labels`, `mono-labels`)
- Meta strings joined with middle dots: "Seed stage · Remote · 2 roles". (`middle-dot-meta`)
- Labels built as "WORD — fragment". (`em-dash-label`)
- One word in a headline set apart in italic, bold, or color: "Hiring, *reimagined.*" (`headline-accent`)
- Numbered markers (01, 02, 03) on content that is not a sequence. (`numbered-markers`)
- An arrow appended to every link and button. (`arrow-cta`)
- Near-black (#0B0B0B, #111, #17150F) standing in for black to look designed. (`tinted-black`)
- Struck-through text as a rhetorical device ("~~old way~~").
- Gradient-filled headline text. (`gradient-text`)
- A thick colored bar down one side of a rounded box to mark a callout or card. (`side-stripe`)
- Emoji standing in for icons in lists, buttons, and headings. (`emoji-icons`)
- Frosted-glass or blurred panels used as decoration rather than to keep something legible over a busy background.
- Hard offset shadows (a solid block shifted down and right) outside a direction that is deliberately brutalist.
- A sign-up form as the closing section of every page.

**Reflex typefaces** (`reflex-fonts`, the same list the scanner uses): Inter, Geist, Instrument Serif, Fraunces, Playfair Display, DM Serif Display, Cormorant Garamond, Newsreader, Space Grotesk, DM Sans, Bricolage Grotesque, Manrope, Plus Jakarta Sans, Outfit, Sora, Syne, and monospace faces used for labels (IBM Plex Mono, JetBrains Mono, Geist Mono, Space Mono). Good faces, chosen so often that they no longer say anything about the product. Choose type from the subject's world; if one of these still fits best, say why.

**Reflex layouts**

- A centered headline with two buttons under it, then a row of logos, then three identical feature cards.
- Alternating image-left, image-right sections for the whole page.
- A bento grid used because it looks current rather than because the content has unequal parts.
- Two competing demos in the first screen. One proof, shown well, beats two shown small.
- A dark band alternating with a light band for rhythm alone.
- The hero-metric template: one giant number, a small label under it, and three supporting stats in a row, standing in for proof the product has not shown.
- A modal for something that could happen in place (an edit, a short form, a confirmation of a reversible step).
- A soft gradient, aurora, or fluid drifting behind the headline. A live graphic shows something about the subject, or it stays out.
- The same fade and rise on every section as it scrolls into view. (`reveal-everything`)

How to use this list: run the scan, read every reflex finding, and for each one either remove it or write a reason that a sceptical art director would accept. "It looks premium" is not a reason. "The product prints boarding passes, so the page borrows the pass's caps codes" is.

## 2. Typography

Type carries most of the page's personality. Treat it as the main design material, not a delivery vehicle.

**Choosing faces**

- One family is often enough. Two only when they differ clearly in structure (for example a grotesque with a slab, or a serif text face with a geometric display), never two near-identical sans faces.
- Start from the subject. Ask what type the product's world already uses: government forms, train timetables, lab reports, packaging, street signage, school notebooks, banking apps. Pick a face that echoes that world, then check it has the weights, scripts (for example Devanagari or Malayalam where the audience needs them), and numerals you need.
- Monospace only when the product is about code, terminals, or tabular data, and then for that content, not for decorative labels.

**Scale**

- Pick one ratio and stick to it. Dense product UI: 1.2 to 1.25. Marketing pages: 1.25 to 1.333, with the display size allowed to jump further.
- A page needs about 6 to 8 sizes in total. Count them; 12 or more means there is no scale. Example marketing scale at a 1.25 ratio from 18 px: 14, 18, 22, 28, 36, 45, 56, with one display size (72 to 96) if the first screen needs it.
- Body text on marketing pages: 17 to 20 px. Product UI body: 14 to 16 px. Nothing a person must read below 14 px; legal and meta text never below 12 px.

**Measure and leading**

- Line length 45 to 75 characters, about 65 ideal. Set it in `ch` (`max-width: 65ch`), not by container width.
- Line height: body 1.45 to 1.65 (serif body at the higher end); subheads 1.2 to 1.3; display 1.0 to 1.1; very large display (over 64 px) 0.95 to 1.05.
- Letter spacing: tighten display type slightly (-0.01 to -0.03 em above about 40 px); leave body at 0; if you must set caps, open them by 0.04 to 0.08 em.

**Hierarchy**

- Change one or two properties per level, not all of them. Size plus weight, or size plus color, is enough. A heading that is bigger, bolder, a different face, a different color, and all caps is shouting.
- De-emphasize secondary text (lighter color, smaller size) instead of emphasizing primary text more.
- Use two or three weights per family (for example 400, 500 or 600, and 700). More weights blur hierarchy.
- Headlines: emphasis comes from the whole line (size, weight, the face itself, line breaks), not from one word in italic.
- Numbers in tables, prices, and stats: tabular figures (`font-variant-numeric: tabular-nums`).
- More space above a heading than below it, so the heading belongs to what follows.

**Setting and loading**

- Balance short headings across lines (`text-wrap: balance`) and avoid single-word last lines in body text (`text-wrap: pretty`).
- Display type rarely goes above 96 px, and tracking never tighter than -0.04 em; past that, letters collide.
- Light text on a dark ground looks thinner and tighter than the same text on light. Add about 0.05 to 0.1 to its line height, a little letter spacing, and avoid weights under 400.
- Separate paragraphs with space or with a first-line indent, not both.
- Load only the weights and styles the page uses. Give each web font a fallback with similar proportions (or tune it with `size-adjust`) so the layout does not jump when the font arrives.
- Never block zoom or text resizing. Size type in `rem` so a person's browser setting still applies. Fluid type mixes rem with viewport units (`clamp(2.25rem, 1.2rem + 3.5vw, 4.5rem)`); a size in `vw` alone ignores text zoom.

**Before and after**

- Before: a mono, tracked, all-caps eyebrow "SCHEDULING · FOR CLINICS" over a 96 px serif headline with one italic phrase, a 20 px body in a geometric sans, and 14 more sizes below.
- After: no eyebrow (the headline says what it is); a 64 px headline in the one family, set tight at 1.02 line height; body at 19 px with 1.55 leading at 60ch; seven sizes on a 1.25 scale.

## 3. Color

- Start from the subject's material world (a fabric, a uniform, a ledger, a city's transit map, a product's packaging), not from a mood word. Name 4 to 6 colors by job: ground, text, muted text, line, accent, status.
- Name tokens by role, not by swatch: canvas, surface (one or two raised levels), text strong and muted, border, action, focus, selection, and success, warning, error, and info. Components use roles; a theme only changes which value each role points to. A token called `blue-500` in a component is a smell.
- Build ramps in OKLCH, where equal steps look equal. Lower the chroma as a ramp nears white or black, or the ends turn garish.
- One accent. It marks the primary action and, at most, one highlight per screen. As a rough guide, the accent covers under 10 percent of any screen.
- Neutrals: build a ramp of 8 to 10 steps and tint it slightly toward the brand hue so greys feel related. Plain white and true black are fine; a near-black is a choice that needs a reason.
- Contrast: body text at least 4.5:1, aim for 7:1; text at 24 px and above (or 18.7 px bold) at least 3:1; borders and icons that carry meaning at least 3:1. Check grey text on any colored ground; it is the most common failure.
- Color never carries meaning alone. Pair it with a label, icon, or position.
- Inverted (dark) sections: at most one or two per page, each with a job (for example the one moment the page shows its product working). Not as rhythm.
- On a colored ground, make secondary text a lighter or darker shade of that ground's hue, not grey. Grey on color looks dirty and often fails contrast.
- Choose light or dark from where and when the product is used (a dashboard open all day in a bright office, an app read in bed), not from its category.
- A dark theme is designed, not inverted: raised surfaces get lighter, accents lose some saturation, and long text is off-white on dark grey rather than pure white on pure black.
- Style the browser's own surfaces to match: text selection, caret, form accent color, scrollbars, focus ring, and link underline offset.
- Gradients only when the subject has one (light, heat, depth, a real product surface). Not as wash.
- Test: view the page in greyscale. If hierarchy disappears, it was relying on color.

## 4. Spacing and layout

**Spacing**

- One spacing scale on a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160. No values off the scale.
- Proximity: space inside a group is clearly smaller than space between groups, about half or less. If a heading sits as close to the paragraph above as to its own paragraph, the grouping breaks.
- Section spacing on desktop: 96 to 160 px between major sections; 48 to 64 px between related blocks. On phones, roughly 60 percent of those.
- Generous space around the one important thing; denser space where people compare or scan.

**Grid and alignment**

- Use a grid and say which: a 12-column grid with a 1120 to 1280 px container is the common case; a narrower editorial column for long reading.
- Pick one alignment logic per page (usually a strong left edge) and hold it. Centered text only for short, single-purpose blocks.
- Asymmetry is a tool: a 7/5 or 8/4 split is often more interesting and more readable than 6/6.
- Every screenful has one focal point: one element clearly larger or higher in contrast than everything else. If two things compete, shrink one.

**Shape and surface**

- Two or three radius values tied to element size (for example 6 px for controls, 12 px for panels), or 0 on purpose. Nested corners: inner radius equals outer radius minus the padding between them.
- At most two elevation levels. Shadows only on things that float (menus, dialogs, a held card), tinted with the ground's hue rather than pure grey.
- Borders or space, rarely both. A card with a border, a shadow, a tinted fill, and a radius is four signals for one idea.
- Group by space before reaching for a box. Never put a card inside a card; use space, a rule, or a heading inside the outer one.
- Rhythm comes from contrast between tight and generous gaps, not from the same gap everywhere.

**Responsive**

- Recompose, do not just shrink. On phones, decide what the first screen shows (usually headline, one line of support, the primary action, and the top of the proof).
- Touch targets at least 44 by 44 px. No horizontal scrolling. Text stays at least 16 px for body on phones.
- The DOM order matches the visual order at every width, so keyboard and screen-reader order follow what people see.
- Long words and names must not break the layout: give flex and grid children that hold text `min-width: 0`, and let text wrap.

## 5. Composition and art direction

The numbers above make a page correct. Composition makes it memorable. These are the moves senior designers use to give a page a point of view.

- **Scale contrast.** The gap between the largest and the body type sets the page's voice. A ratio of about 4 to 6 times (for example a 88 px headline over 18 px body) reads confident; under 2.5 times reads timid. Spend the big size once per screen.
- **Tension and rest.** Let one element press against an edge, cross a column line, or run off the frame, and keep everything around it calm. A layout where nothing touches anything has no energy; a layout where everything does has no focus.
- **Cropping.** Crop product shots and photos with intent: tight enough to show the one detail that matters, never so loose that the subject floats in empty space. Show the real interface at a size where its text is readable.
- **Density as a choice.** Decide where the page is airy (the claim, the one proof) and where it is dense (comparison, specs, logs). Uniform medium density is the generated default.
- **A signature detail.** One small, crafted thing that belongs to this product: a custom cursor on a drawing tool, a ticket-stub edge on an events page, a live counter driven by real data. It should survive the name-swap test on its own.
- **Image direction.** Write one line on what images show and how (light, angle, crop, color treatment) before choosing any. Mixed photographic styles on one page look assembled, not directed.
- **Restraint check.** When the page is built, remove one decorative element. If nothing is lost, leave it out.

## 6. Copy budgets

Words are design material. Long copy flattens every layout.

- Headline: one glance, about 4 to 10 words. It says what the product does, for whom, or the outcome, in plain words. Clever lines need a plain subhead.
- Subhead: one sentence, 25 words at most.
- Primary action: a verb and an object that say what happens ("Book a demo", "Create your profile"). One primary action per screen; a second is quieter.
- Section: one job. If a section needs more than about 60 words of body text, split it or turn it into a list or a visual.
- Concept and early-stage landing pages: about 5 to 7 sections. Cut the rest.
- Never invent numbers, logos, testimonials, or integrations. If proof does not exist yet, show the product's core moment instead.

Before: "Our platform reads every booking request, matches it to the right clinician, and explains each match. It only confirms after the patient agrees, and their details stay private until then." (31 words, three ideas.)
After: "Patients pick a time; we match them to the right clinician and confirm only when they agree." (17 words, one idea, the consent kept.)

## 7. Imagery and proof

- Real product UI beats illustration. If the product does not exist yet, design an honest mock of its single most important moment, large enough to read, and label it as an example.
- One proof in the first screen, shown well. A demo, a screenshot, a real record, a chart with a stated takeaway.
- Illustrations and icons follow one style, one stroke weight, one corner treatment. No icon tile above every heading.
- Stock photos only when they show the real setting or people the product serves, and never as filler.

## 8. Motion

- One orchestrated moment per page at most (a first-load sequence or one reveal that shows how the product works). Not fade-and-rise on every section.
- Motion that answers an action (open, expand, confirm, drag) is welcome. Keep it short and in proportion to the distance moved: about 100 to 160 ms for small changes (hover, toggle, checkbox), 150 to 250 ms for menus and small panels, and 200 to 400 ms for dialogs, drawers, and large moves. Ease out (a fast start that settles) for both entering and leaving, and keep it interruptible.
- Task motion stays quiet and quick so work is not slowed. Expressive motion is for the rare moment that should be noticed, such as a first load or a finished milestone.
- Move what triggered the change: a menu grows from its button, a panel slides from its edge.
- Respect `prefers-reduced-motion`: keep state changes, drop the travel.
- Easing curves, how often a thing should animate, performance rules, and how to review motion are in references/interaction-craft.md section 2. The tools (GSAP for animation, Unicorn Studio for interactive graphics) and tested code are in references/motion-and-graphics.md.

## 9. Interaction and accessibility

The interaction floor (labels, keyboard, focus, states, forms, dialogs, announcements, zoom, translation, and failure handling) is in references/accessibility-and-states.md. Read it for any page with controls and for every component. The craft layer above it (feedback timing, motion engineering, type-setting details, theme surfaces, performance, and the finish kit) is in references/interaction-craft.md.

## 10. Three tests before calling a direction done

- **Name-swap test:** replace the product name with a competitor's. If the page still works unchanged, it is generic. Change the parts that survived the swap.
- **Squint test:** blur the screenshot (or step back). You should still see one focal point per screen and clear groups.
- **Five-second test:** someone sees the first screen for five seconds. Can they say what it is, who it is for, and what to do next? If not, fix the first screen before anything else.
