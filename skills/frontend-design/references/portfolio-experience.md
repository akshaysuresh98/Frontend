# Portfolio Experience

A portfolio is an authored account of a person's work and judgement. It is not automatically a résumé, a marketing landing page, or a designer's visual playground. Its job is to help a specific visitor understand who this person is, what they can do, how they think, what evidence supports that, and what to do next.

## 1. Start with the visitor and the evidence

Before art direction, identify:

- **Primary visitor:** recruiter, hiring manager, founder, client, collaborator, or peer. Choose one primary visitor; secondary visitors must not distort the page.
- **Target role or opportunity:** use the owner's actual target, seniority, and constraints.
- **Core proposition:** one plain-language sentence that could not be pasted unchanged onto a competitor's site.
- **Evidence inventory:** shipped work, experiments, operating artifacts, case studies, writing, talks, credentials, tools, and measurable outcomes. Mark each item as verified, owner-reported, illustrative, or in progress.
- **Conversion:** the one action the visitor should take (contact, view a case study, download a résumé, or connect).

Never invent employers, clients, metrics, endorsements, project outcomes, credentials, screenshots, or shipped status. Where evidence is missing, create a clearly labelled placeholder or omit the claim.

## 2. Choose an identity concept, not a template

Write three genuinely different concepts before building. A concept must come from the person's actual work, worldview, material, or interests—not from a trend board. Possible concept families include:

- **Character / personal artefact:** an avatar, object, desk, notebook, collection, or personal motif with a real connection to the person.
- **Editorial archive:** a strong typographic identity with a clear index of work, writing, and background.
- **Cinematic story:** a controlled sequence of image, type, and movement that introduces a point of view.
- **Interactive metaphor:** a TV channel, operating console, map, lab, field guide, or other metaphor that helps visitors explore the work.
- **Systems atlas:** a visual map of how the person diagnoses, builds, operates, and measures work.

These are prompts, not presets. Do not reuse a reference's composition, brand assets, wording, signature illustration, or exact interaction. Combine at most two concept families; one clear idea is stronger than a collage of trends.

## 3. Build the narrative around inspectable work

A practical structure for many personal portfolios:

1. **Introduction:** name, role direction, concise proposition, location/time-zone only if useful, and primary action.
2. **Selected work:** three to five strongest, relevant projects; each tile states the problem or outcome, not just a project name.
3. **Case studies:** context, role, constraints, diagnosis, decisions, build/operation, result, learning, and evidence. Make individual contribution explicit when work was collaborative.
4. **Capabilities:** group skills by the work they enable, not by a long logo cloud. Separate practiced skills from tools merely explored.
5. **About / trajectory:** relevant experience, point of view, education or certifications where they support the target role.
6. **Contact:** one clear route, plus useful secondary links such as LinkedIn or résumé.

This is a flexible content model, not a required six-section template. Let the available evidence determine the order and length.

### For GTM, growth, product, and operations portfolios

Do not imitate a visual designer's gallery of polished mockups. Show the actual thinking and operating system:

- **Diagnosis:** market, ICP, segmentation, funnel, workflow, or operational problem.
- **Model:** research, data model, qualification logic, scoring, lifecycle, or process map.
- **Play:** campaign, GTM motion, experiment, workflow, or operating cadence.
- **Engineering:** enrichment, automation, integrations, agent orchestration, CRM or reporting setup; show architecture and key decisions.
- **Measurement:** baseline, metric definition, observed result, limitations, and next iteration.

Useful evidence can include redacted workflow diagrams, before/after process maps, sample records clearly labelled as synthetic, campaign logic, dashboards with illustrative data labelled as such, teardown notes, decision logs, and short screen recordings. A diagram should explain a real relationship; it is not a decorative hero graphic.

For each case study, answer: What was the starting problem? What did I personally do? What changed? How do we know? What remains uncertain? If no live production result exists, call it an experiment or build—not a client result.

## 4. Make the visual system expressive but legible

- Choose typefaces from the person's subject matter and voice. A portfolio does not need a fashionable serif/sans pairing or monospace metadata.
- Use large type only where it creates hierarchy or identity. Body copy remains comfortably readable and line lengths controlled.
- Use one memorable visual move: a character, custom illustration, typographic treatment, interactive system map, unusual navigation, or image sequence. The rest of the interface supports it.
- Use real work imagery where available. If an artifact is confidential, redact it or reconstruct a representative synthetic example and label it honestly.
- Make project previews varied only when their content warrants different treatment; avoid a grid of identical generic cards.
- Keep navigation and project discovery predictable even when the opening is experimental.
- Do not use fake metrics, fake client logos, fake testimonials, fabricated browser windows, or invented availability states.

## 5. Motion and interaction

Motion should reveal hierarchy, connect related information, show state, or make exploration more understandable. It must not delay access to the content.

- Prefer a small motion vocabulary: one entrance treatment, one transition family, and a few purposeful hover/focus responses.
- Use scroll-linked animation only when the relationship to scroll is clear and the content remains accessible without it.
- Keep sound off by default; provide an obvious mute/stop control if sound is offered.
- Avoid mandatory intro loaders, scroll hijacking, cursor-only controls, perpetual motion, and transitions that block navigation.
- Support prefers-reduced-motion; reduce or remove nonessential movement, parallax, and autoplay.
- Every interactive affordance must work with keyboard and touch, expose focus, and have a meaningful accessible name.
- Test motion at mobile widths and on lower-powered devices; avoid large continuous WebGL scenes unless they materially improve understanding and have a static fallback. Animation uses GSAP and interactive graphics use Unicorn Studio, as references/motion-and-graphics.md describes.

## 6. Recruiter and hiring-manager usability

- The first screen should answer who the person is, what kind of work they do, and where to inspect proof.
- Do not make the visitor solve a puzzle to find projects, résumé, or contact details.
- Make the résumé link downloadable or clearly openable; do not imply a download if no file exists.
- Case studies should be scannable with headings, short summaries, and visible outcomes or status.
- Use meaningful page titles, metadata, semantic headings, alt text, and working external links.
- Ensure mobile visitors can reach work and contact without relying on hover or elaborate gestures.

## 7. Portfolio-specific review

In addition to the general visual rubric, test these tasks with a fresh reviewer:

1. In five seconds, identify the person's target role and strongest proposition.
2. Find the strongest case study in two actions or fewer.
3. Explain the person's contribution and the evidence for the result.
4. Find résumé and contact details on a phone.
5. Use the site with keyboard only and with reduced motion enabled.

Score each task pass/fail. Any failure in tasks 1–4 is a P1 information-architecture issue, even if the page looks impressive. Check that all metrics and claims have a source or an explicit label, and that the visual concept remains distinctive without reducing legibility.

## 8. Reference notes

See references/reference-sites.md for the individual portfolio examples and discovery galleries reviewed for this guide. Study what each site does well; do not reproduce its visual identity or assets.
