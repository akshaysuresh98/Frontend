# Reference Sources

Reviewed 2026-12-16. Step 4 of the skill asks for three strong references before any design work. Specialist skills to learn from (posters, GSAP, interaction, three.js) are in references/skill-library.md. This file lists where to find them and how to use them. Everything here is for studying structure, hierarchy, evidence, behavior, and craft. Nothing here is a template to reproduce. Sites and repos change, so check that what you open is current.

## How to use references

1. Identify a feature that supports the current product's goal.
2. Record the structure or interaction in plain terms.
3. Translate the principle into the current product's own content, constraints, and visual direction.
4. Check that the result remains recognizable as its own product.

Do not copy a site's name, copy, branded colors, page composition, screenshots, illustrations, or visual identity. A reference is evidence and inspiration, not permission to reproduce its assets. Before reusing any code from a library or repository, read its license and keep whatever attribution it requires.

**Galleries follow trends.** Many showcased sites share the current generated-page look. When a gallery pick matches a pattern in references/taste-rules.md, treat that as a warning, not as permission. Prefer references from the product's own category over whatever is popular this month.

## Product sites

Four live product sites with useful storytelling, chosen for the first milestone.

- [Freckle](https://www.freckle.io/): presents GTM workflows operated from a terminal, with the SaaS product as the main experience and a CLI as an extension. Study how a specialized workflow is explained in concrete user terms, and how the promise connects to the work people need to complete.
- [Attio](https://attio.com/): leads with a specific pipeline and revenue outcome, then supports it with product demonstrations, record data, and agent activity. Study how a complex platform shows its working surface without relying only on broad claims.
- [LangChain](https://www.langchain.com/): frames its platform around running, improving, and governing agents, pairing the main promise with customer proof, case studies, and product paths. Study the link between a claim, a visible example, and the next step for each audience.
- [Folk](https://www.folk.app/): explains the sales workflow through concrete records, conversations, tasks, pipeline states, and recent activity. Study how realistic information makes an interface feel purposeful.

### Tech and SaaS house style

Five sites behind references/saas-tech-style.md, reviewed 2026-12-16. The owner chose this look for tech and SaaS sites.

- [Freckle](https://www.freckle.io/): framed column with hairline sides and a dot grid; the app window on a vivid gradient panel; gradient art panels behind UI cards; a dark gradient closing band.
- [Unify](https://www.unifygtm.com/): a large editorial headline, a full-width atmospheric image holding a real prompt box, tabs by role.
- [Parallel](https://parallel.ai/): monospace navigation and buttons with keyboard hints, a sky panel with a tabbed prompt card, a copy-onboarding-prompt button, with-and-without comparisons.
- [Floqer](https://floqer.com/): plain grotesque headline, numbered product sections with bold-lead bullets, a numbered security grid, buttons for the agents it runs in.
- [Standout](https://standout.work/): framed cards, the story told as small real UI cards, numbered steps, with-and-without tabs.

## Galleries of real sites and apps

Use these to find category references quickly. Filter by industry or page type, then open the live site rather than judging from the thumbnail.

- [Land-book](https://land-book.com/): landing pages, updated daily, filterable by industry and style.
- [Lapa Ninja](https://www.lapa.ninja/): landing page examples sorted by category.
- [SaaSFrame](https://www.saasframe.io/): real SaaS product interfaces and marketing pages; useful for seeing how products show their working surface.
- [Mobbin](https://mobbin.com/): searchable screens and full flows from shipped apps and websites; best for onboarding, settings, and empty states.
- [Pageflows](https://pageflows.com/): recorded user flows from real products; best for multi-step tasks such as sign-up or checkout.
- [Awwwards](https://www.awwwards.com/): award-winning creative sites; good for craft and motion, often too showy to copy for a product page.
- [SiteInspire](https://www.siteinspire.com/): web design sorted by style, type, and subject.
- [Httpster](https://httpster.net/): a long-running showcase of standout sites.
- [Minimal Gallery](https://minimal.gallery/): clean, functional sites; useful when the direction is restraint.
- [One Page Love](https://onepagelove.com/): single-page sites; useful for tight, short landing pages.

### Galleries for one section at a time

When one part of a page is weak, compare it against many examples of just that part.

- [Supahero](https://www.supahero.io/): hero sections.
- [Navbar Gallery](https://www.navbar.gallery/): navigation bars.
- [Pricing Pages](https://pricingpages.design/): pricing pages.
- [CTA Gallery](https://www.cta.gallery/): call-to-action sections.
- [Social Proof Examples](https://socialproofexamples.com/): testimonials, logo walls, and trust blocks.
- [Footer](https://www.footer.design/): footers.

## Design systems with public guidance

These are written by teams who test their work with real users. Read them for the reasoning behind a pattern: spacing, form behavior, content style, accessibility, and states.

- [GOV.UK Design System](https://design-system.service.gov.uk/): the plainest, most tested guidance on forms, errors, content, and accessibility. Read it before designing any form.
- [IBM Carbon](https://carbondesignsystem.com/): a dense product UI system with clear guidance on data tables, grids, and type scales.
- [GitHub Primer](https://primer.style/): guidance for developer tools and dense, text-heavy interfaces.
- [Material Design 3](https://m3.material.io/): thorough coverage of components, states, color roles, and motion.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines): platform conventions, hierarchy, and touch targets for anything people use on a phone.

## Component libraries

Use these for behavior and accessibility: keyboard support, focus handling, ARIA roles, and state. Do not take their default look as the design direction; restyle with the plan's own tokens.

- [Radix Primitives](https://www.radix-ui.com/primitives): unstyled, accessible components for React.
- [React Aria](https://react-spectrum.adobe.com/react-aria/): Adobe's accessible behavior hooks and components, with detailed notes on each interaction.
- [Headless UI](https://headlessui.com/): unstyled, accessible components for React and Vue from the Tailwind team.
- [shadcn/ui](https://ui.shadcn.com/): copy-in components built on Radix. Its default styling is now itself a common generated look, so treat it as a starting structure only.

## Type and color

- [Fonts In Use](https://fontsinuse.com/): an archive of real typography in context, searchable by typeface and industry. Use it to find type from the subject's world rather than the usual defaults.
- [Typewolf](https://www.typewolf.com/): font pairings and sites showing typefaces in use.
- [Radix Colors](https://www.radix-ui.com/colors): accessible color scales with a documented role for each step; useful when building a token palette.

## Open-source repositories

Read these to see how mature teams build and document interfaces, and how other agent design skills are written. Check each license before reusing anything.

- [anthropics/skills](https://github.com/anthropics/skills): Anthropic's public Agent Skills, including a frontend-design skill (Apache-2.0) that informed the reflex list here.
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0): a design vocabulary and review commands for coding agents.
- [alphagov/govuk-frontend](https://github.com/alphagov/govuk-frontend) (MIT): production code behind the GOV.UK Design System; good for accessible form markup.
- [carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) (Apache-2.0): IBM's design system code, tokens, and component documentation.
- [primer/react](https://github.com/primer/react) (MIT): GitHub's React implementation of Primer.
- [adobe/react-spectrum](https://github.com/adobe/react-spectrum) (Apache-2.0): the code behind React Aria and React Spectrum.
- [radix-ui/primitives](https://github.com/radix-ui/primitives) (MIT): the source of Radix Primitives.
- [alexpate/awesome-design-systems](https://github.com/alexpate/awesome-design-systems) (Unlicense): a maintained index of public design systems, for finding one close to the product's category.

## Personal portfolio references and directories

These sources are useful for studying personal portfolio storytelling, unusual art direction, work archives, and portfolio discovery. Open the live site when possible; a gallery thumbnail is not enough to judge interaction or responsive behavior.

### Individual portfolio examples

- [About Sen](https://about.senbuzy.com/): character-led introduction and a clear visual identity. Study how a human subject can become the memorable entry point; do not use a character as decoration if it has no connection to the person's story.
- [Quang Dinh](https://quangdinh.im/): a nostalgic television-channel metaphor with scroll-driven transitions, sound, and playful navigation. Study the idea of turning browsing into a coherent experience; keep sound optional and never make navigation depend on it.
- [Meer Mohsin](https://meermohsin.me/): cinematic portrait, bold type, visual storytelling, and a strong dark/red art direction. Study the relationship between image, typography, and pacing; preserve readability and avoid text collisions.
- [Deji Ajetomobi](https://dejiajetomobi.com/): a disciplined editorial information grid paired with an unconventional blackletter wordmark, a navigable archive, and project filtering. Study the contrast between a strong identity and highly legible information architecture.
- [Haoqi Design](https://haoqi.design/): concise point of view, visible current work, and a clear link between craft, AI exploration, and shipped projects. Study how a focused statement can frame a varied body of work.
- [Sandra Creates](https://sandracreates.com/): personality-led creative studio presentation with clear service/work groupings and proof. Study how character and visual motifs support a memorable brand.
- [Jackie Hu](https://jackiehu.design/): playful desktop-object storytelling, interactive modes, and then a comparatively calm, inspectable project archive. Study the contrast between an expressive opening and a useful work index.
- [Clevir](https://clevir.li/): atmospheric, minimal introduction. Study restraint and pacing; ensure the visitor can still identify the person and purpose quickly.
- [Tim Made It](https://www.timmadeit.com/selected-works): a scrapbook-like work archive with selected projects and a separate playground for experiments. Study how a portfolio can distinguish considered work from exploratory practice.
- [Katherine Le](https://katherine-le.com/): spacious typography, a clear selected-projects section, an about statement, résumé, and contact path. Study how calm presentation can remain complete and easy to navigate.

### Portfolio discovery galleries

- [Bestfolios](https://bestfolios.com/portfolios): curated portfolios, résumés, and case studies across design disciplines.
- [Wall of Portfolios](https://www.wallofportfolios.in/): portfolio discovery with role, experience, country, and style filters; useful for comparing how people at different career stages present work.
- [Pafolios](https://pafolios.com/): a curated gallery with portfolio and case-study categories across designers, developers, studios, and other creative roles.
- [Prettyfolio](https://prettyfolio.com/): historical visual inspiration reference from the supplied screenshots; verify the destination before relying on it because the domain currently redirects to unrelated content.
- [Portfolio Project](https://portfolioproject.io/): a curated visual portfolio index with searchable examples.
- [One Page Love — Portfolio](https://onepagelove.com/genre/portfolio): a large collection of single-page and personal portfolio examples, filterable by style, platform, technology, and color.

**Reference review note (2026-12-19):** the individual sites above were checked through live pages, search-indexed descriptions, or both. Some pages were not fully accessible to text extraction; treat those observations as screenshot/search-backed rather than a complete interaction audit. The Prettyfolio domain redirect is a warning, not a design endorsement. Gallery directories are discovery tools, not quality standards.
