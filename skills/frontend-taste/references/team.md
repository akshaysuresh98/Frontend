# The studio team

How Frontend Taste works as a small design studio: one lead, ten specialists, seven stages. Read this when a job is bigger than a small change, or when the person says "use the team".

It adds people and reviews to the ten steps in SKILL.md. It does not replace them: the interview still asks and waits, installs still wait for a yes, and "When rules disagree" still decides.

## The idea behind it

Good studios differ in many ways and agree on a few. This process keeps those few:

1. **Decide what to say before how it looks.** Every later choice is judged against one written idea, not against taste.
2. **Look at several real directions, then commit to one.** A direction is shown in use on a screen, never as swatches.
3. **The people who start a job finish it.** Small team, one maker per page, no passing the page around.
4. **Motion grows from the idea,** and only once the still design works.
5. **Somebody who did not make it reviews it,** against the brief.
6. **One person has the last word.**
7. **Show something real early.** The first screen is built, seen and judged before anything below it.

And one rule for agents, which a studio of people does not need: **split by what an agent has to know, not by its job title.** Two agents that must understand the same page in full cost twice and drift apart. So the page has one maker, who wears several hats. A specialist becomes a separate agent only in three cases: it explores a route on its own, it makes a piece with a folder of its own, or it reviews with fresh eyes. The one exception is the motion designer, who takes over a finished still page while everyone else keeps their hands off it.

## The seven stages

No stage starts until the one before has passed. `scripts/team.mjs gate <stage>` checks what can be checked from the files.

| Stage | SKILL.md steps | What it leaves behind | Made by | Checked by | Passes when |
| --- | --- | --- | --- | --- | --- |
| 1. Brief | 0 to 3 | `design-brief.json`, the skills and the team agreed | lead | the person | every question is answered by the person |
| 2. Idea | 5, 6 | `design-team/idea.md`: one line, who for, the difference, proof, what it feels like and must not feel like, the words | strategist | lead | it is true, it matters to these people, and it would be wrong on a competitor's page |
| 3. Direction | 4, 5 | up to three first-screen sketches, then `DESIGN.md` | art directors, then lead | critic; the person picks | one route expresses the idea best, holds on a phone, and has one thing worth remembering |
| 4. First screen | 7, 8 | the real first screen and its pictures | lead | critic | no P0 or P1, every score 4 or more |
| 5. Whole page | 6, 7 | the rest of the page, then its motion; separate pieces in their own folders | lead, motion designer, animator, graphic artist, design systems | their own bar | everything promised exists |
| 6. Checks | 8, 9 | pictures at eleven widths, two reviews | lead fixes | critic and tester | both pass, on the version that will be handed over |
| 7. Hand-over | 10 | the report, `DESIGN.md`, the known gaps | lead | producer | everything asked for is there or named as missing |

**DESIGN.md** has these headings, so that every specialist finds the same thing in the same place: Direction, Tokens, Layout, Phone, Bold move, Motion, Defaults kept. "Phone" says how the phone version is composed, not that it is responsive. "Motion" holds two or three principles written as behaviour, and what stays still. "Defaults kept" lists reflex patterns with their reasons. Only the lead edits it.

## Who is on the team

The full job descriptions are in this skill's `agents/` folder, one file each. The lead is you, the session talking to the person.

| Who | Covers | Hands over | Separate agent when |
| --- | --- | --- | --- |
| **Lead** (creative director) | decides, builds the page, talks to the person | the finished job | never: there is one |
| **Brand strategist** | branding: what to say and why | `idea.md` | a new product has no brand yet, on a full team |
| **Art director** | branding and design: how it looks | a sketch and half a page per route | full team, up to three at once |
| **Design systems designer** | tokens, components, states | token file, `components.md` | several screens share one system, on a full team |
| **Builder** | building screens | one screen | a second and third screen, after the first has passed |
| **Motion designer** | how the page itself moves and answers | the page in motion, `motion.md` | motion is rich or a scroll story |
| **Animator** | films, interactive graphics, 3D, GIFs | one piece in its folder | the brief asks for that piece |
| **Graphic artist** | posters, sharing images, diagrams, illustration | one piece in its folder | the brief asks for that piece |
| **Design critic** | judging the look | a review | always, unless the job is solo |
| **Quality tester** | breaking it at every size | a review | always, unless the job is solo |
| **Producer** | project management | the plan, the gates, the check against the ask | once, at the end of a full-team job; the script does the rest |

Motion and animation are two jobs on purpose. The motion designer makes the page behave; the animator makes something people watch.

## Size the team to the job

Every helper agent starts from nothing and uses tokens of its own. Anthropic reports that several agents typically use 3 to 10 times the tokens of one for the same task, so a team has to earn its place. In our own trial one helper used about 230,000 tokens (between 177,000 and 267,000), and telling it to be brief did not change that. The number of helpers is what you can control. If one review is all that fits, take the critic; if two, add the tester. In the trial those two found the most.

- **Solo, no helpers:** a component, one poster, a fix, or any narrow request. The lead does it with the ten steps. Skip this file.
- **Small, 3 helper runs and one more per separate piece or for rich motion:** one page in a known direction. The lead makes everything; a critic sees the first screen, and a critic and a tester see the finished page.
- **Full, about 10 runs:** a new product with no brand plus one more hard part (rich motion, a bold direction, a film), or three hard parts of any kind.

```
node <skill-folder>/scripts/team.mjs plan design-brief.json --page index.html
```

It prints the team, who is not needed and why, who writes which file, and the number of helper runs. Tell the person that number, in the same message that asks about the installs, with the smaller choice beside it ("The full team starts 10 helpers; the small one starts 4. Which one?"). `--size small` or `--size solo` changes the size. `--max-runs 5` sets a ceiling: the plan gives up the least useful runs first, says which, and keeps the last critic longest. If the person has already said how much to spend, use that and do not ask.

## Run it

1. **Plan** with the command above. It saves `design-team/board.json`.
2. **Start a specialist** with the message this prints, and nothing more:

   ```
   node <skill-folder>/scripts/team.mjs brief critic --stage first-screen
   node <skill-folder>/scripts/team.mjs brief art-director --stage direction --route a
   node <skill-folder>/scripts/team.mjs brief animator --stage build --piece film
   ```

   It names the job, what to read, which one or two skills to learn, the only files it may write, and how to report. A specialist sees neither this conversation nor the skills you have open, so whatever it needs must be in that message or in the files. Add one or two facts if they matter ("the person disliked the last page for being plain"); do not add your opinion of the work to a reviewer's message.
3. **Which kind of agent.** In Claude Code the specialists show up as `frontend-taste:critic` and so on, with their limits built in. Where they do not, start a general helper with the same message: it begins by reading its job description. Codex works the second way.
4. **Start at most four at once,** and only makers whose files do not overlap. The plan prints who writes what.
5. **Save each review word for word** to the file the plan names. The critic and the producer cannot write files, so you copy their last message.
6. **Run the gate** before you move on: `team.mjs gate first-screen`. Exit code 6 means not yet, and it says why. `team.mjs status` shows every stage.

**At the direction stage:** render each route at 1440 and 390 px into `design-team/shots/direction/`, then ask the critic to rank them. Show the person the pictures, your recommendation and the reason in one sentence, and wait for their pick. If they said "pick for me", choose and say which. Build from the chosen sketch rather than starting again.

**Before the last checks:** picture the page being used, not only the page at rest: the main thing on it opened, one step done, everything done, the main button pressed (`render.mjs --steps`). A critic who only sees the page at rest cannot judge how it feels, and says so.

**When the job is more than one page:** build and pass the first screen of the first page, let the design systems designer turn it into rules, then start one builder for each further page, side by side.

## Reviews that find something

Two tests of this skill went wrong in ways a good review would have caught. The first page was judged by the session that made it. The second was looked at in three widths; it broke between them, and when the window was resized. So:

- **The reviewer never made it.** A critic gets the brief, the idea, the plan and the pictures. No code, no explanation, no earlier scores.
- **Ask one question at a time.** The critic judges the look, the tester tries to break it, the producer compares it with the ask. None of them fixes anything.
- **The critic answers from memory first.** If all it remembers is "clean" or "a grid", the page is too plain, however tidy.
- **The brief's own words count.** Rich motion, a bold page or a named reference must be clearly there, not hinted at. With rich motion the critic also gives a motion score, and needs moving pictures for it (`render.mjs --motion`).
- **The tester looks at eleven widths,** from 320 to 1920 (`render.mjs --widths sweep`), and changes the window's size with the page open and part-way scrolled (`--steps`). "Nothing overflowed" is a measurement. The question is whether the layout was composed for that width.
- **A review is about one version.** Change the page and the review is out of date; the gate notices.
- **Every P0 and P1 is fixed or shown to the person.** The lead can turn down a P2 or P3, with a reason in `design-team/decisions.md`.
- **Three rounds at most.** If the third still fails, the direction is wrong: go back to stage 3 instead of polishing.

## When people disagree

1. A specialist who disagrees writes it under "For the lead" and carries on with the safest reading. Specialists do not argue with each other.
2. The lead decides once, using the order in SKILL.md ("When rules disagree"): the floor, the brief, the project's own system, then this skill's rules. Between two specialists, the one whose job it is wins, inside that job: the motion designer on motion, the tester on whether something works.
3. Write the decision and its reason in one line in `design-team/decisions.md`, so that nobody reopens it.
4. If it would change what the person asked for, it is theirs to decide. Ask them.

## Who may touch what

| File | Written by |
| --- | --- |
| `design-brief.json`, `DESIGN.md`, `design-team/board.json`, `decisions.md`, `asks.md` | lead only |
| the page's source | lead; the motion designer during its turn, when the lead does not touch it |
| the token file, `components.md` | design systems designer, or the lead when there is none |
| `design-team/idea.md` | strategist, or the lead |
| `design-team/routes/<letter>.*` | the art director with that letter |
| `design-team/<piece>/` | the animator or graphic artist making that piece |
| `design-team/reviews/`, `shots/`, `test/` | reviews saved by the lead; the tester writes its own review, pictures and test copies |

No agent runs a git command that touches the whole project, installs anything, signs in, or runs another repository's scripts. Write anything the person asks for along the way into `design-team/asks.md` in their own words; the producer checks the result against it. Leave the `design-team/` folder out of what goes live.

## Only the lead talks to the person

The interview, the yes to installs, the size of the team, the pick of a direction, accounts, payments and anything public stay between the person and the lead. A specialist that needs an answer reports the question, and the lead asks it. No agent's opinion ever counts as the person's answer.

Five kinds of message reach the person and no others: the interview, one message with the installs and the team, the directions to pick from (full team only), a question that only they can answer, and the hand-over.

## When nothing can show the page

Reviews need pictures. If no browser starts here, offer once to render on GitHub (references/visual-qa.md, "Render on GitHub, after a yes"), or ask the person for screenshots. Until pictures exist, write the reason in `design-team/not-seen.md`. The critic then sits out, because it cannot judge a look from code, and saves its runs; the tester checks the code; the directions are chosen from their notes and from the art directors' own drawings, which are not pictures of the page. The gate never passes the Checks stage in that state: the page is handed over as "built, not visually checked".

## One session, no helpers

In a claude.ai chat, or anywhere that cannot start helpers, the same people work one after another. Plan with `--no-agents` (the plan does this by itself when the brief's host is claude.ai).

1. At each stage open only that specialist's file in `agents/`, do its job, and write its file. In a chat without files, post the content under a heading with the file's name.
2. Before a review, stop making. Read the brief and `idea.md` again, open the pictures fresh, and fill in the review form with `independent: no`.
3. Say in the hand-over that the reviews were done by the maker. That is weaker than a second pair of eyes, and the person should know.

If the interview was skipped, or there is no Node, there is no plan to print: use the tables above by hand.

## Signs that the team is not helping

- Two agents are reading the same files to do halves of one thing. Give it to one.
- An agent's report is longer than the work. Ask for files and ten lines.
- The lead is checking on agents that are still working. Wait for them to report.
- Reviews keep passing at the first look. Read the evidence lines; a score without something seen on a picture is a guess.
- The same finding comes back twice. The cause is in the idea or the direction, not the page.
