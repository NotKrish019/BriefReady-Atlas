# Krish: product lead and app logic

**You build** the app behind the screens: it moves the user from step to step, calls the server, saves the project and
compares the client's reply. You also bring everyone's work together and put it live.

| | |
|---|---|
| **Your folders** | `src/features/app-shell`; `src/app/page.tsx` |
| **Shared files only you change** | `src/shared`, `package.json`, `SPEC.md`, after telling the team |
| **Do not edit** | The screens and shared look (Swastik), `src/rules` (Janis), `src/server` and `src/app/api` (Anika) |
| **You depend on** | Swastik's screens, Janis's rules, Anika's API. Use the sample data until they are pushed |
| **Waiting on you** | Everyone needs task 1.1 |

## Phase 1: Core (push by 31 Dec, 6 pm; live by 9 pm)
- [ ] **1.1 GitHub.** Create the repo, push `main`, add the other three, send them the link.
- [ ] **1.2 The flow.** Replace the Phase 0 page with real steps that show Swastik's screens one at a time. Handle going
  back.
- [ ] **1.3 Connect the review.** Paste calls `/api/analyse`. Pass the result through Janis's rules to the questions, brief
  and checklist. Pass loading and errors to the screens.
- [ ] **1.4 Saving.** Keep the project in browser storage, reuse the result when the same message is pasted, and add
  "Delete everything".
- [ ] **1.5 Deploy.** Connect the repo to Vercel and add the Groq key there.

**Done when:** on a phone, you can paste a message on the live site, see the review, and copy the questions.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Hide the review.** Analysis runs after Paste, but nothing from it shows until Commit is done or skipped.
- [ ] **2.2 Connect blind spots.** Keep the freelancer's answers in the browser and pass them only to `sortAnswers` and
  `compareReply`.
- [ ] **2.3 Compare the reply.** Build `compareReply`, tests first. No reply on a decision is "still-open". A reply that
  fits no option is "compare".
- [ ] **2.4 Connect Reveal.** Call `/api/reply` with decision ids only, then use `mergeReply` to refresh the review, brief
  and checklist, keeping any text the user edited.
- [ ] **2.5 Private record.** Save in the browser how many Sure answers turned out wrong, and in which categories.

**Done when:** the sample reply shows that the Sure answer about photos was wrong, and no request to our server
contains the freelancer's answers. Check this in the browser's Network tab.

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 User tests.** Aim for 10 client and builder pairs, as promised in Round 1. Start asking people on 31 Dec.
  Write down the real number, even if it is lower.
- [ ] **3.2 Test Anika's work:** odd messages, very long ones, a phone number, and the AI switched off.
- [ ] **3.3 Final check** of the live site on a phone and a laptop. Then submit.

## Prompt for each task
> I am Krish. Start task 1.2 in docs/tasks/KRISH.md. Read the types it uses first, stay in my folders, and show me the result in the browser when it works.

## Be ready to explain
Why the freelancer's answers never leave the browser, and how the app moves from one step to the next.
