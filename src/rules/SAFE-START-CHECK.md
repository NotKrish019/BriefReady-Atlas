# Safe Start check (task 3.1)

**Checked by Claude on 31 December 2026, at Janis's request.** The check covers 26 invented messages. The points were
written by hand to stand in for the AI, because no real AI call has been made yet. For each task, the question was: "could
an open answer change this?" The answer was written down before running the code.

## Result
| Round | Messages | Tasks | Wrongly "start now" at first | After the fixes |
|---|---|---|---|---|
| First check | 6 | 15 | 0 | 0 |
| 1 | 5 | 16 | 6 | 0 |
| 2 | 5 | 17 | 8 | 0 |
| 3 | 5 | 17 | 5 | 0 |
| 4 | 5 | 16 | **0** | 0 |

Rounds 2, 3 and 4 were each new to the rules when first run. **No "start now" task now depends on an open answer in any
of these messages.** Two harmless tasks in round 3 (a weather widget and directions) wait although they could start.

## What was wrong, and the fix
A task used to wait only if it contained a word on our lists, so "Show our past projects" was treated as safe just because
we had not listed "projects". Now a task starts only if the rules recognise it and nothing open affects it. A task they do
not recognise waits for the biggest open questions. This follows the task sheet: "If in doubt, wait."

## Checked again with the real AI
Anika ran the rules with the real AI on 31 December and found three more tasks wrongly marked "start now": "two or three
options" and "vector files wanted" for a logo, and "5 page website" for a law firm. The rules treated them as recognised
because the number of options, the file type and the number of pages were settled. That says nothing about what the work
needs. Now only answers about scope and content make a task recognised, the finished product waits for every big question,
and all logo work waits for the kind of logo and its style. These cases run in `anika-safe-start.test.ts`. **Anika then ran
the fixed version: the law firm and logo messages are right with the real AI, and all three tasks wait.**

## Still open
- These are small sets written by Claude, not real clients. Do not present them as an accuracy score.
- [ ] Repeat with at least five messages through the real AI, using the fixed version.
- A "start now" task can still change in small ways, such as its colours, while the visual style is open.

The cases run in `safe-start.test.ts` and `safe-start-rounds.test.ts`.
