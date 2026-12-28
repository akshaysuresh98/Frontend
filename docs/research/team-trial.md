# The studio team's first trial (28 December 2026)

What happened when real helper agents followed the job descriptions in `skills/frontend-taste/agents/`. Six runs of a general helper agent in Claude Code, each started with the message that `team.mjs brief` prints. No browser starts on the machine used, so the new page was never seen.

## 1. The reviewers, on a page we knew the faults of

The page was Sakta, a made-up to-do app built with this skill alone earlier the same day. The session that made it had scored it 4 of 5 on everything, 5 for colour. Opened on a real screen, it turned out not to be responsive. The critic and the tester got the brief, the plan and the pictures; the tester also got the code. Neither was told that anything was wrong.

| | Skill alone | Critic | Tester |
| --- | --- | --- | --- |
| Verdict | 4 of 5, hand over | fix; lowest score 2; motion 2 | fix; seven serious faults |
| The empty phone in the first picture | not mentioned | first finding | noted |
| Grid lines drawn over the words | not mentioned | second finding | found, with the line of CSS |
| Broken after making the window narrower | not tested | could not know | found, with the cause and the fix |
| Rich motion was asked for | called done | "hinted at, not clearly there" | |

They also found faults that nobody had listed: task cards 44 px off the hours they belong to, an invisible button that the keyboard lands on, and two task names printed over each other on every tick. The gate for the last stage refused the page (exit code 6).

## 2. A small made-up job, from idea to checks

Mendry, a neighbourhood repair club: one page with a first screen and two short sections. The lead wrote the idea, chose the route, wrote the plan and built the still page. Four helpers did the rest.

- **Two art directors, two different ideas.** Route a: the headline itself came in broken and has been mended with a zip, a lamp flex and a radio knob. Route b: your own arms in mittens, carrying the lamp you could not throw away. The lead chose a. Neither is on the list of reflex looks, and neither would suit another product.
- **The motion designer** let the headline mend itself and left the last letter of the zip for the visitor to close, by dragging it or by pressing the main button. It also found that part of the lead's drawing sat behind the letters.
- **The tester** found three serious faults in the lead's page by reading the code: the button fell off the first screen on short phones, the message after pressing opened below the visible area, and the headline would be cut if its font did not arrive. The lead fixed those and most of the smaller ones.
- **The gate** then asked for another look, because the page had changed since the review. That look was not bought, to keep the cost down, so the trial ends at "built, not visually checked".

The page's script was also run in a page simulator (jsdom) with motion on, with reduced motion and without the animation library. It gave no errors, and the headline ended mended in all three. A simulator draws nothing, so this says nothing about how it looks.

## What it cost

| Run | Tokens, as Claude Code counts them | Time |
| --- | --- | --- |
| Critic, 15 pictures | 177,000 | 1.5 min |
| Tester, 49 pictures and the code | 267,000 | 5 min |
| Art director a | 259,000 | 9 min |
| Art director b | 229,000 | 7 min |
| Motion designer | 259,000 | 10 min |
| Tester, code only | 195,000 | 4.5 min |

About 1.4 million tokens for six runs. Asking helpers to be brief cut their steps and not their tokens. The number of helpers is what decides the cost, so `plan` now prints an estimate.

## What was changed because of it

- The plan says what the helpers will cost and puts the smaller choice beside the full team.
- The critic could not judge the page in use, because every picture showed it at rest. The gate now points out missing pictures of the page being used.
- Art directors and testers must check short windows, not only narrow ones. The tester also checks that the result of the main button can be seen, and what happens when the font does not arrive.
- Where nothing renders, an art director may make one plain drawing with the real fonts, labelled as a drawing.

## Not proven

- **That a whole page made by the team looks better.** The made-up page was never seen in a browser and never judged by the critic. The same job was not finished with the skill alone, so there is no side by side comparison. The evidence is that two reviewers caught what the maker had missed, and that two directions came out truly different.
- The native agents (`frontend-taste:critic` and the rest) were listed by Claude Code but not started; general helpers read the same job descriptions.
- Not tried: brand strategist, design systems designer, builder, animator, graphic artist and producer as separate agents; the full team; Codex; an upload to claude.ai.
