# Krish: product lead and full-stack

**You build** the Paste, Commit and Reveal screens, and the app that connects everyone's work and puts it live.

| | |
|---|---|
| **Your folders** | `src/features/app-shell`, `paste`, `commit`, `reveal`; `src/app/page.tsx` and `layout.tsx` |
| **Shared files only you change** | `src/shared`, `package.json`, `SPEC.md`, after telling the team |
| **Do not edit** | Swastik's four screens, `src/components/ui` and `globals.css`, `src/rules` (Janis), `src/server` and `src/app/api` (Anika) |
| **You depend on** | Swastik's shared look and screens, Janis's rules, Anika's API. Use the sample data until they are pushed |
| **Waiting on you** | Everyone needs task 1.1 |

## Phase 1: Core (push by 31 Dec, 6 pm; live by 9 pm)
- [ ] **1.1 GitHub.** Create the repo, push `main`, add the other three, send them the link.
- [x] **1.2 Paste screen.** Text box with a character limit (`MAX_MESSAGE_LENGTH`), a "try a sample" button, a notice naming
  Groq before anything is sent, and clear loading and error states.
- [x] **1.3 The flow.** Replace the Phase 0 page with real steps, one screen at a time. Handle going back.
- [ ] **1.4 Connect the review.** Paste calls `/api/analyse`. Pass the result through Janis's rules to the questions, brief
  and checklist. Pass loading and errors to the screens.
- [x] **1.5 Saving.** Keep the project in browser storage, reuse the result when the same message is pasted, and add
  "Delete everything".
- [ ] **1.6 Deploy.** Connect the repo to Vercel and add the Groq key there.

**Done when:** on a phone, you can paste a message on the live site, see the review, and copy the questions.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [x] **2.1 Commit screen.** Up to six decisions (`MAX_COMMIT_QUESTIONS`), highest impact first. The user taps an option,
  then Sure or Guessing. Each can be skipped, and so can the whole step. Do not hint at what the client said.
- [x] **2.2 Hide the review.** Analysis runs after Paste, but nothing from it shows until Commit is done or skipped.
- [ ] **2.3 Connect blind spots.** Keep the freelancer's answers in the browser and pass them only to `sortAnswers` and
  `compareReply`.
- [x] **2.4 Compare the reply.** Build `compareReply`, tests first. No reply on a decision is "still-open". A reply that
  fits no option is "compare".
- [ ] **2.5 Reveal screen.** A box for the client's reply, then the user's answer beside the client's words for each
  decision. Make a wrong Sure answer stand out. "compare" means the user judges it themselves. Call `/api/reply` with decision ids only, then use `mergeReply` to refresh the review, brief
  and checklist, keeping any text the user edited.
- [x] **2.6 Private record.** Save in the browser how many Sure answers turned out wrong, and in which categories.

**Done when:** the sample reply shows that the Sure answer about photos was wrong, and no request to our server
contains the freelancer's answers. Check this in the browser's Network tab.

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 User tests.** Aim for 10 client and builder pairs, as promised in Round 1. Start asking people on 31 Dec.
  Write down the real number, even if it is lower.
- [ ] **3.2 Test Anika's work:** odd messages, very long ones, a phone number, and the AI switched off.
- [ ] **3.3 Clean up.** Once every screen is built, ask Swastik to delete `Placeholder.tsx`.
- [ ] **3.4 Final check** of the live site on a phone and a laptop. Then submit.

## Prompt for each task
> I am Krish. Start task 1.2 in docs/tasks/KRISH.md. Read the types it uses first, stay in my folders, and show me the result in the browser when it works.

## Be ready to explain
Why the freelancer's answers never leave the browser, and how the app moves from one step to the next.

## Status after the night of 30 December
- Ticked tasks were tested with the invented sample and with faked server replies, not with the real rules or API.
- **1.4, 2.3 and 2.5 are wired but not tested with the real parts.** Do this first after merging.
- Also try these in the browser then, as they have not been run there: a second, different reply; retrying a
  rules-only review; "Already settled in the first message"; and the rules-only label on Review after a reply.
- 1.1 and 1.6: see [docs/krish/DEPLOY.md](../krish/DEPLOY.md). Nothing has been pushed.
- 3.1: see [docs/krish/USER-TESTS.md](../krish/USER-TESTS.md). Messages for the team are in [docs/krish/MESSAGES.md](../krish/MESSAGES.md).
- To see the whole flow before the merge: `npm run dev`, then open http://localhost:3000/?sample=1

**31 December:** Anika's server and Swastik's screens are merged and connected, and the flow was clicked through
with sample data. Janis's rules are not pushed, so nothing has run with real parts yet.
