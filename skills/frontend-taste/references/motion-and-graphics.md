# Motion and Interactive Graphics

Which tool to use when a page moves, and how to use it so that everyone can still read the page. The owner of this skill chose two tools: **GSAP** for animation and **Unicorn Studio** for interactive graphics. Read this file when the plan includes either one. Whether something should move at all, and for how long, is in references/interaction-craft.md section 2.

Checked on 2026-12-22 against GSAP 3.15.1 and Unicorn Studio 2.6.6. Every code sample below was run in Chrome, with reduced motion on and off. Check the current documentation before relying on a newer version.

## 1. Pick the tool

| The page needs | Use |
| --- | --- |
| Hover, press, focus, a menu or a tooltip opening | CSS transitions. No library |
| Steps that play in order, a section driven by scroll or pinned, text revealed line by line, an SVG that draws or morphs, a layout that rearranges, a drag with momentum | GSAP |
| A live picture that reacts to the cursor or scroll: light, glass, liquid, grain, depth on a photo, lettering with a material | Unicorn Studio |
| A live demo of the product's own interface: a widget people can click, a list they can tick, a control that changes state | Build it in the page's code: HTML, CSS and SVG, with GSAP for sequences and transitions.dev for state changes; two.js or Konva when it is drawn on a canvas. Not Unicorn Studio, whose scenes are visual effects, not working interfaces. Label sample data, and give it a still version for reduced motion |
| An object people turn around and inspect | three.js, with threejs-skills from references/skill-library.md |
| A small line figure that reacts | Hairline, from references/skill-library.md |
| A picture that has no reason to react | A still image or a short muted video. It costs far less |
| Quick, consistent transitions for interface states (dropdowns, modals, toasts, number changes) | CSS, with transitions.dev's free transitions and token scale, from references/skill-library.md |
| A Lottie file a designer supplies, an animated GIF, a drawn 2D canvas, or a video rendered from code | The matching library in references/skill-library.md: Lottie Web, gifenc, two.js or Konva, Motion Canvas, Manim, or Cinetic for a full film (section 5) |

- **Most pages need one of these at most.** Motion or a live graphic is the page's one bold move (step 5 of SKILL.md) or it stays out. "None" is a good answer.
- **Say what it shows.** Before building, write one sentence: what this movement or graphic tells people about the subject, and what makes it respond. If the sentence would fit any product, change the idea.
- **Respect the project.** If it already uses another animation library, stay with that one unless the person wants to switch. Two animation libraries on one page is a defect. Adding GSAP or Unicorn Studio to an existing project is a new dependency, so ask first.
- **One driver per property.** Never let a CSS transition and GSAP animate the same property of the same element. They fight, and it stutters.

## 2. GSAP

Install it with `npm install gsap`, plus `npm install @gsap/react` in a React project. Every plugin comes in the same package and is free, for commercial sites too. The license rules out one use: building a no-code animation tool that competes with Webflow. For the full method, read gsap-skills (references/skill-library.md).

Build the still page first. Then add motion to a page that already works.

### A reveal, in plain HTML

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script>
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.step', {
      y: 24, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06,
      scrollTrigger: { trigger: '.steps', start: 'clamp(top 75%)' },
    });
  });
</script>
```

### The same reveal in React

```jsx
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Steps({ steps }) {
  const root = useRef(null);
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.step', {
        y: 24, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: 'clamp(top 75%)' },
      });
      ScrollTrigger.refresh(); // the page may have loaded long before this component did
    });
  }, { scope: root });
  return <ol ref={root}>{steps.map((step) => <li className="step" key={step}>{step}</li>)}</ol>;
}
```

`useGSAP` removes the animation when the component leaves. In Vue, Svelte and Astro, do the same by hand with `gsap.context()` and its `revert()`. In Next.js the file needs `'use client'`.

### A pinned, scroll-driven section

```js
gsap.matchMedia().add('(min-width: 64rem) and (prefers-reduced-motion: no-preference)', () => {
  gsap.timeline({
    scrollTrigger: { trigger: '.story', start: 'top top', end: '+=150%', pin: true, scrub: 0.5 },
  })
    .from('.story-chart', { scaleY: 0, transformOrigin: 'bottom', ease: 'none' })
    .from('.story-note', { y: 16, opacity: 0, ease: 'none' });
});
```

On a phone, or with reduced motion on, nothing is pinned and the section reads as normal stacked content.

### Rules

1. **Everything that moves goes inside `gsap.matchMedia()`** with `(prefers-reduced-motion: no-preference)`, as above. GSAP does not check the setting for you. Put any width condition in the same call, for example `(min-width: 961px) and (prefers-reduced-motion: no-preference)`. Never decide once at load with `matchMedia(...).matches` or `innerWidth`: a pin set up for a wide window stays on when the window narrows, and never starts when it widens. The scan reports that as `width-read-once`.
2. **The page must be complete without the script.** Hide things from the script with `gsap.from()`, never in the stylesheet. Then a blocked script leaves a plain page, not a blank one.
3. **Fade content with `opacity`, not `autoAlpha`.** `autoAlpha` also sets `visibility: hidden`, so until the reveal runs, the Tab key skips the links inside, and screen readers and find-in-page cannot reach the text. Keep `autoAlpha` for things that really are closed, such as a menu.
4. **Content near the end of the page can stay invisible for good.** A trigger such as `top 75%` may sit further down than the page can scroll, so it never fires. Write `clamp(top 75%)`, and call `ScrollTrigger.refresh()` when the trigger is created after the page has loaded (a route change, a tab, loaded content). `clamp()` alone is not enough in that case.
5. **Call `ScrollTrigger.refresh()` after anything changes the height of the page:** late images without a size, an opened accordion, more results.
6. **Animate `x`, `y`, `scale`, `rotation` and `opacity`.** Width, height, top, left, margin and padding make the browser lay out the page again on every frame. For a real layout change use the Flip plugin.
7. **Use a timeline for steps in order,** not a chain of delays. Put the ScrollTrigger on the timeline, never on a tween inside it.
8. **Pin one section at most,** for about one to two screens of scrolling. Never change how fast the page scrolls, and never trap the scroll.
9. **One reveal, not one on every section.** The same fade and rise down the whole page is a reflex (`reveal-everything` in the scan).
10. **Splitting a heading into lines:** use `SplitText.create()` with `autoSplit: true`, and create the animation inside `onSplit` and return it, so it is split again when the font arrives or the width changes. Leave `text-wrap: balance` off that heading; the two disagree about where lines break. Keep the first screen's headline readable from the first moment, so animate what sits beside it instead.
11. **Take out `markers: true`** before hand-off.

**Weight,** compressed: the core is 28 KB, ScrollTrigger 18 KB, SplitText 4 KB. Load it after the first screen's text, and load only the plugins in use.

## 3. Unicorn Studio

[Unicorn Studio](https://www.unicorn.studio) is a visual editor for live graphics that run in the page. You design a scene there, publish it, and place it in the page with an embed ID. It is not a skill to install: it runs in the person's own account.

### Ask first

Connecting it is a separate yes from installing skills. Say these three things in plain words before asking:

- **They sign in themselves,** in their own browser. Never ask for a password or a key in the chat.
- **What it costs.** The free plan publishes up to 8 scenes, each with a Unicorn Studio mark on it. A commercial site needs the paid plan (on 2026-12-22, $20 a month, or $168 for a year). Check [the pricing page](https://www.unicorn.studio/pricing) before quoting it.
- **It is optional.** Without it, build the page with a still image in the same place.

To let the agent edit scenes, connect it once. The person keeps the project open in a browser tab while the agent works.

| Where | How |
| --- | --- |
| Claude Code | `claude mcp add --transport http unicorn-studio https://mcp.unicorn.studio/mcp`, then the person runs `/mcp`, chooses unicorn-studio and approves it in the browser |
| Codex | `codex mcp add unicorn-studio --url https://mcp.unicorn.studio/mcp` |
| claude.ai | in Unicorn Studio, open a project, click Connect your agent, pick Claude and approve |
| No connection | the person makes the scene themselves and gives you its embed ID |

### Design the scene

- **Start from the subject:** its material, light, tool or data. A brewery might show liquid settling in a glass; a map company, terrain that lights up under the cursor.
- **A soft gradient, aurora or fluid drifting behind the headline says nothing** about the product and is already a common generated look. If the graphic would suit any company, use none.
- **Unicorn Studio lists example scenes** that agents may embed, with their IDs and the settings you can change: [the catalog](https://www.unicorn.studio/llm-example-projects.txt). Use one to learn or to try an idea. Unchanged, it is a graphic other sites have too.
- **Name the settings you will need in code** (an amount, a color) as variables in the scene. Variables are the supported way to change a scene from the page.
- **Real text stays in HTML.** Words inside a scene cannot be selected, translated or zoomed.

### Place it, in plain HTML

```html
<style>
  .graphic { position: relative; height: 26rem; background: #0b1026; } /* what people see if the scene cannot run */
  .graphic-canvas { position: absolute; inset: 0; }
  .graphic button { position: absolute; right: 1rem; bottom: 1rem; min-height: 44px; }
</style>
<div class="graphic">
  <div class="graphic-canvas" id="graphic"></div>
  <button type="button" id="graphic-toggle" hidden>Pause animation</button>
</div>
<script src="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.6.6/dist/unicornStudio.umd.js"></script>
<script>
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  UnicornStudio.addScene({
    elementId: 'graphic', projectId: 'EMBED_ID', ariaLabel: 'Say what the graphic shows',
    production: true, scale: 0.75, fps: 30,
  }).then((scene) => {
    if (!('paused' in scene)) return; // no WebGL 2 here, so there is nothing to pause
    const toggle = document.getElementById('graphic-toggle');
    const setPaused = (paused) => {
      scene.paused = paused;
      toggle.textContent = paused ? 'Play animation' : 'Pause animation';
    };
    setPaused(calm.matches);
    calm.addEventListener('change', (event) => setPaused(event.matches));
    toggle.addEventListener('click', () => setPaused(!scene.paused));
    toggle.hidden = false;
  }).catch(() => {}); // the background stays
</script>
```

### Place it, in React

`npm install unicornstudio`, then import from `unicornstudio/react`, `/next`, `/vue` or `/svelte`. Give the wrapper the same CSS as above.

```jsx
import { useEffect, useState } from 'react';
import UnicornScene from 'unicornstudio/react';

export function HeroGraphic({ projectId, label }) {
  const [paused, setPaused] = useState(true);
  useEffect(() => setPaused(matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  return (
    <div className="graphic">
      <UnicornScene projectId={projectId} ariaLabel={label} paused={paused} lazyLoad={false} production scale={0.75} fps={30} />
      <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Play animation' : 'Pause animation'}</button>
    </div>
  );
}
```

### Rules

1. **Pause it for reduced motion yourself.** The library does not check the setting, and a scene keeps moving for people who asked for stillness. A paused scene still shows its first frame, so look at that frame.
2. **Give it a pause button.** Anything that moves by itself for more than five seconds beside other content needs one (WCAG 2.2.2).
3. **Plan for no graphic.** Without WebGL 2 the scene is not drawn. The background color or image behind it must look finished alone, and nothing people need may exist only in the scene.
4. **Give the container a real width and height,** or nothing shows and the page jumps.
5. **Describe it or hide it.** Set `ariaLabel` to what it shows; otherwise a screen reader says "Unicorn Studio Scene". If it is only decoration, put `aria-hidden="true"` on its container.
6. **Text over a moving picture** needs enough contrast at the picture's lightest and darkest moment. A plain panel or an even dark layer behind the words is the safe way.
7. **Pin the script version** (`@v2.6.6`, not `@latest`), so the page cannot change without a deploy.
8. **Leave an option out to turn it off.** In the `data-us-...` attributes any value switches an option on, including `"false"`.
9. **Keep it light.** The library is 64 KB compressed, before the scene and its images. Start at `scale` 0.75 and `fps` 30, with `dpi` between 1 and 1.5, and raise them only if you can see the difference. Load a scene below the first screen lazily; load the first screen's scene at once (`lazyLoad={false}` in React). Set `production` once the scene is published in production mode.
10. **One scene per page is plenty.** Browsers stop drawing the oldest canvas when a page has too many (about 16 on a computer, 8 on Android).
11. **Try it on a real phone.** If it stutters or warms the phone, show a still image at that width.

## 4. Both together

GSAP can drive a scene through one of its variables, for example so a graphic fills as a story scrolls:

```js
const state = { amount: 0 };
gsap.to(state, {
  amount: 1, ease: 'none',
  scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: true },
  onUpdate: () => scene.setVariable('Amount', state.amount),
});
```

Use the variable's exact name and stay inside its range; a wrong name only logs a warning. If the scene already reacts to scroll inside Unicorn Studio, do not drive it from GSAP as well. With a smooth-scrolling library, pass the position on with `UnicornStudio.setScroll(y)`.

## 5. A launch video for the same product

When the brief asks for a film (a launch, a feature update, a product ad), make it after the page's first screen exists, so both share one direction.

1. **Learn the method:** read Cinetic Studio (`cinetic-studio` in references/skill-library.md) in full. Its rules lead for the film; this skill's floor and honesty rules still apply.
2. **Share the page's system:** the same product name, words, sample data, type family, colour tokens and the one bold move. Download the font file itself (an open-licensed TTF or OTF) to render the film; do not let the renderer fall back to another face.
3. **Plan before drawing:** one sentence a viewer could repeat to a friend; a phrase carried through the cuts, where a change inside the phrase (a word replaced, a number changing) drives the next picture; one visual rule for the whole cut. Test it on mute: with the words hidden, something specific must still happen.
4. **Keep it moving:** a card standing still on an empty ground is a slide, not a film. In every shot something carries the eye: the product's own change of state, the phrase reflowing, or the camera following an element into the next composition. Hold still only on purpose, for the end card (1 to 1.5 s).
5. **Defaults when the brief is open:** 1920 by 1080 (or 1080 by 1920 when it is for phones first), 60 frames a second, 16 to 22 s for one feature, 22 to 32 s for a launch. One line of sans-serif type, regular or medium, about 5 to 8 percent of the short edge tall.
6. **Render:** Motion Canvas or Remotion when the project has Node (check Remotion's licence), Cinetic's own scripts when they run, otherwise draw each frame with cairo, Pillow or a canvas and pipe the frames to FFmpeg. Sample time at frame centres.
7. **Deliver a file that plays on phones:** H.264 High, yuv420p, BT.709 tags, `+faststart`, AAC stereo at 48 kHz; about -16 to -14 LUFS with true peak below -1 dBTP. Check the decoded frame count and duration, and look at frames from every shot, the joins and the end card before calling it done.
8. **Honesty:** a made-up product and sample data are labelled on the end card; no invented customers, logos or numbers. Name the music or say the sound was generated.

## 6. Check it

1. **Scan** every file of the page in one run: `node <skill-folder>/scripts/slop-scan.mjs src/`. It reports motion that ignores the reduced-motion setting, debug markers left on, animated layout properties, scenes without a description, and unpinned scripts.
2. **Render twice.** Plain `render.mjs` asks for reduced motion: everything must be visible and still. With `--motion` it moves as it does for most people and takes a screenshot at each stop on the way down. Look at both sets. Text reported as "still invisible after scrolling" is usually a reveal that never ran.
3. **By hand:** jump to the end of the page and back, reload halfway down, press Tab through a section before scrolling to it, use the pause button, and slow the processor down in the browser's tools.

## Sources

Read on 2026-12-22 and restated in this skill's own words: GSAP's documentation, [standard license](https://gsap.com/community/standard-license/) and the greensock/gsap-skills repository; Unicorn Studio's documentation on [embedding](https://www.unicorn.studio/docs/embed), [performance](https://www.unicorn.studio/docs/performance), [connecting an agent](https://www.unicorn.studio/docs/mcp) and [pricing](https://www.unicorn.studio/pricing), and its [runtime guide for agents](https://www.unicorn.studio/unicornstudio-llms.txt); and WCAG 2.2 (2.2.2 Pause, Stop, Hide). The sizes, the reduced-motion behavior, the invisible-content cases and the Tab key behavior were measured, not quoted.
