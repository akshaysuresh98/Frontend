# Accessibility, States, and Resilience

A page that looks right but cannot be used by keyboard, read at 200 percent zoom, or recovered from an error is not finished. This file is the interaction floor. Read it for any page with controls, forms, menus, dialogs, or live data, and for every component. Sources are listed at the end; the rules are restated here in this skill's own words.

## 1. Start from the platform

- Use the native element first: `<button>` for actions, `<a href>` for navigation, `<label>` with every input, `<fieldset>` and `<legend>` for a group of radios or checkboxes, `<dialog>` for a modal. A styled `<div>` needs everything the native element gives for free, and usually misses some of it.
- For a custom widget (tabs, menu, combobox, listbox, disclosure, tooltip), follow its pattern in the WAI-ARIA Authoring Practices Guide: roles, states, and keys. Where the guide does not cover a case, copy how a well-tested native control behaves.
- Name things the way HTML and ARIA do (`expanded`, `selected`, `pressed`, `invalid`), so the design and the code describe the same states.
- Set `lang` on the root element, and `dir="rtl"` where the language needs it.

## 2. Every control has a name and a label

- Most fields need a visible label. Placeholder text is not a label: it vanishes on input and is often too faint to read.
- A control with no visible text (an icon button) still needs an accessible name (`aria-label` or visually hidden text). An `aria-labelledby` that points at an element that never rendered leaves the control with no name at all, so only point at something that is always there.
- Hint text sits next to the field it describes and is tied to it with `aria-describedby`. Keep long, structured help (lists, tables) out of `aria-describedby`; screen readers read it as one flat string.
- Buttons name the action and its object ("Save draft", "Delete 3 files"), not "OK" or "Submit".

## 3. Keyboard and focus

- Everything that works with a mouse works with Tab, Shift+Tab, Enter, and Space. Escape closes whatever popped up and returns focus to the control that opened it.
- A composite widget (tabs, toolbar, listbox, grid, radio group) is one Tab stop; arrow keys move inside it, and Home and End jump to the ends.
- Focus order follows the visual and reading order. If CSS moves something visually, check that the DOM order still makes sense.
- Focus is always visible. Show a strong ring when the person is using a keyboard (`:focus-visible`), with at least 3:1 contrast against what surrounds it. Never remove the outline without replacing it (`focus-removed` in the scan).
- Long navigation gets a skip link to the main content. Pages use landmarks (`header`, `nav`, `main`, `footer`) and headings that nest in order, so screen-reader users can jump around.
- No focus traps, except inside an open modal, which must trap focus until it closes.
- A focused control is never hidden behind a sticky header, cookie banner, or chat bubble (WCAG 2.2, focus not obscured). Give the page `scroll-padding-top` equal to the sticky header's height.

## 4. Pointer, touch, and hover

- Hover is a mouse-only signal. Touch screens emulate it badly: a hover style can stick after a tap. Never put essential content or the only path to an action behind hover, and make sure every tooltip's content also opens on focus and is reachable on touch.
- Hit targets at least 24 by 24 px everywhere (the WCAG 2.2 minimum), and at least 44 by 44 px on touch layouts, with space between neighbours. Small visual icons can sit inside a larger hit area.
- Anything done by dragging (reordering, sliders, maps, swipe to dismiss) also works with a single tap or click and from the keyboard (WCAG 2.2, dragging movements).
- A pressed state shows on press and clears if the pointer slides off before release.
- Show distinct states for hover, focus, pressed, and disabled. Focus and hover must not look identical, because they mean different things.

## 5. The full set of states

Decide every state before styling, and treat them as a fixed list rather than loose booleans. A component lives in one named state at a time, which makes each one easy to design, test, and expose (for example as `data-state="open"`).

For each component and each screen, design and render:

| State | What it needs |
| --- | --- |
| Default | Real content, not lorem ipsum. |
| Hover, focus, pressed | Visibly different; focus visible at 3:1. |
| Disabled | Readable (it still needs about 3:1 to be seen), with a reason nearby when the user would wonder why. Prefer explaining over disabling. |
| Loading | Keeps the layout steady; says what is loading; for waits over about a second, shows progress or a skeleton shaped like the result. |
| Empty | Says what will appear here and the one action that fills it. Never a blank panel. |
| Error | Names what went wrong and how to fix it, next to where it happened. Keeps everything the user typed. |
| Success | Confirms what happened, near the action that caused it, and says what comes next. |
| Overflow | Long names, long words, huge numbers, 1000 rows. Text wraps or truncates on purpose (with the full value available), never clips. |

## 6. Forms and validation

- Check a field when the person finishes it (on blur or submit), not on every keystroke. Real-time checks are for rules the person is actively working toward, such as password requirements.
- An error message says what is wrong and what to do, in plain words: "Enter a date after today", not "Invalid input". Put it next to the field, link it with `aria-describedby`, and mark the field invalid.
- On submit with errors, show a summary at the top that links to each field, and move focus to it.
- Never clear a form because of an error. Show server-side errors on the fields they belong to, and clear each one once the person edits that field.
- Use the right input types and `autocomplete` values so phones show the right keyboard and browsers can fill details. Inputs on phones use at least 16 px text so iOS does not zoom in on focus.
- Do not ask for the same information twice in one flow; fill it in or offer it to pick (WCAG 2.2, redundant entry).
- Sign-in never depends on remembering or transcribing something: allow paste and password managers in every field, and do not use a puzzle as the only check (WCAG 2.2, accessible authentication).
- Help (a contact link, a chat, a phone number) sits in the same place on every page that offers it (WCAG 2.2, consistent help).

## 7. Dialogs, menus, and other layers

- Use a modal only when the person must decide before going on. Prefer inline expansion, a new page, or a side panel otherwise.
- When a modal opens, focus moves into it (to the first field, or to its heading when the content is long); the page behind becomes inert and is visibly covered; Escape and a visible close button both close it; focus goes back to the control that opened it.
- For a destructive confirmation, put initial focus on the safe choice ("Keep file"), and name the destructive one exactly ("Delete file").
- Keep messages near their cause. A toast in a far corner is missed by people using screen magnifiers and by anyone looking at the form. Confirmations and errors belong beside the action.

## 8. Announcing changes

- Changes that happen without a page load (results updated, item saved, an error after a request) must be announced to screen readers.
- A live region only announces reliably if it is already in the page before the change. Render an empty status region on load, then put the message into it. Use a polite status for routine updates; reserve an assertive alert for something that blocks the person.
- Do not announce on page load, and do not announce every keystroke.

## 9. Color, contrast, and motion

- Body text 4.5:1 or more; large text (24 px, or 18.7 px bold) 3:1 or more; icons, input borders, and focus rings that carry meaning 3:1 or more.
- Meaning never rests on color alone: pair it with text, an icon, or a pattern. Check charts in greyscale.
- Nothing flashes more than three times a second. Respect `prefers-reduced-motion`: keep the state change, drop the travel.
- Pages still work when the user overrides colors (Windows high-contrast or forced colors). Check that borders, focus, and icons survive `forced-colors: active`.

## 10. Resilience: does it survive real conditions?

Run these on the rendered page, at least once per page type:

- **Zoom:** 200 percent and 400 percent browser zoom. Content reflows into one column with no horizontal scrolling and nothing hidden. Do not block pinch zoom (`zoom-blocked` in the scan).
- **Text spacing:** raise line height to 1.5, paragraph spacing to 2 times, letter spacing to 0.12 em, and word spacing to 0.16 em. Nothing should clip.
- **Long and translated text:** add 30 to 40 percent more text (German and Finnish run long), a 40-character word, and a right-to-left language. Use logical properties (`margin-inline-start`, `padding-block`) so layouts mirror correctly, and format dates, numbers, currencies, and plurals with the platform's `Intl` APIs, not by hand.
- **Real data:** empty lists, one item, 1000 items, very large and negative numbers, missing images, slow and failed requests.
- **Failures:** the page should still show its core content and links when JavaScript fails, and stay readable when CSS fails (semantic HTML in a sensible order). Flex and grid children that hold long text need `min-width: 0` so they can shrink.
- **Input methods:** keyboard only; a phone with touch; a screen reader for a few minutes (VoiceOver, NVDA, or TalkBack), checking that headings, landmarks, labels, and announcements make sense.

Automated checkers catch only part of this and sometimes flag things that are fine. Use them as a first pass, never as the verdict.

## 11. Use realistic content in every check

Design and test with content shaped like the real thing: plausible names, real task wording, real lengths, a messy address, a price with tax. Lorem ipsum and "Step 1, Step 2" hide whether the design carries meaning on its own. Mark sample data as sample data.

## Sources

Read for this file, in late 2026: the GOV.UK Frontend accessibility acceptance criteria and contributing guides (alphagov/govuk-frontend, MIT); IBM Carbon's accessibility testing guides and its decision record on realistic example content (carbon-design-system/carbon, Apache-2.0); Primer React's live-region decision record and its dialog accessibility contract (primer/react, MIT); React Aria's quality, forms, and "Building a Button" interaction articles (adobe/react-spectrum, Apache-2.0); Radix Primitives' philosophy on WAI-ARIA patterns and finite named states (radix-ui/primitives, MIT); the harden and polish guidance in Impeccable (pbakaus/impeccable, Apache-2.0); and Anthropic's webapp-testing skill (anthropics/skills). The WCAG 2.2 additions (focus not obscured, target size, dragging, redundant entry, accessible authentication, consistent help) were checked against the W3C recommendation in December 2026. Each rule here is restated, not copied.
