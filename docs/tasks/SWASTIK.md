# Swastik: rules and logic

**You build** the part that makes the decisions. AI only reads the message. Your code decides what is Confirmed, what is a
blind spot, what to ask first, and what is safe to start.

| | |
|---|---|
| **Your folder** | `src/rules`, including `decision-lists` |
| **Do not edit** | Anything else. You may read everything |
| **You depend on** | Nobody. `src/shared/sample.ts` has all the data you need |
| **Waiting on you** | Anika needs 1.1 to 1.3. Krish needs 1.4 and 1.5 |

Every function already exists in `src/rules/index.ts` with its inputs and outputs fixed. Build each in its own file and
keep exporting it from `index.ts`. They must be pure: no AI, network, storage or clock.

## Phase 1: Core (push by 31 Dec, 6 pm)
- [ ] **1.1 Decision lists.** Write `website` first (8 to 12 decisions), then `mobile-app`, `logo`, and a general `other`
  list covering all six categories. The website list must cover who supplies text and photos, how customers order or join,
  number of pages, deadline, who updates the site, rounds of changes, and visual style. Test that ids are unique.
  *Push the website list as soon as it is ready.*
- [ ] **1.2 Finding words.** `findVagueWords` ("modern", "simple", "ASAP", "attractive", "pretty", "good" and similar)
  and `detectProjectType`. Match whole words, so "app" is not found in "happy".
- [ ] **1.3 Labels.** `labelPoints`:
  - AI call 1 says settled **and** call 2 says firm: **Confirmed**
  - The calls disagree, or the check is missing: **Unclear**
  - No point, but a keyword or vague word is in the text: **Unclear**, quoting it
  - Nothing at all: **Missing**
- [ ] **1.4 Questions.** `pickQuestions`: at most three, blind spots first, then highest impact. Never ask about
  something Confirmed.
- [ ] **1.5 Brief and checklist.** `buildBrief` uses confirmed points only, with `null` for every open decision.
  `buildChecklist` makes tasks from confirmed deliverables and features. Use the point id or decision id as the field id,
  so users' edits can be kept.

**Done when:** the sample review produces the same questions and brief as `SAMPLE_QUESTIONS` and `SAMPLE_BRIEF`.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Blind Spot Check.** `sortAnswers`, with a test for each case:

  | | The client said it | The client never said it |
  |---|---|---|
  | **Sure** | compare | blind-spot |
  | **Guessing** | reread | open-decision |

  An Unclear point counts as "the client said it".
- [ ] **2.2 Safe Start.** In `buildChecklist`, a task waits if an open decision's `affects` words appear in it. List every
  decision it waits on. If in doubt, wait.
- [ ] **2.3 After the reply.** `mergeReply`: a reply can settle an open decision, and a vague reply stays Unclear. Silence
  in the reply never removes something already Confirmed.
- [ ] **2.4 Leak test.** Prove that changing the freelancer's answers never changes the labels, brief or checklist.

**Done when:** no `it.todo` is left in `rules.test.ts`, and the sample checklist splits the same way as
`SAMPLE_CHECKLIST` (your task wording can differ).

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 Hand-check Safe Start** on at least five messages: no "start now" task may depend on an open answer. Write
  down the results, because Round 1 promised this proof.
- [ ] **3.2 Test Janis's work:** edit, copy and reload the brief, checklist and questions.
- [ ] **3.3 Write half a page** on how labels and blind spots are decided, and give it to Janis.

## Prompt for each task
> I am Swastik. Start task 1.3 in docs/tasks/SWASTIK.md. Write the tests first and show me they fail, then build it and explain each rule in simple words.

## Be ready to explain
Why code decides the labels instead of AI, and what makes something a blind spot.
