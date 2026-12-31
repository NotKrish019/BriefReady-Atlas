# Krish: product lead and full-stack

**You build** the screens at both ends of the flow, the shared look, and the app that connects everyone's work.

| | |
|---|---|
| **Your folders** | `src/features/app-shell`, `paste`, `commit`, `reveal`; `src/components/ui`; `src/app/page.tsx`, `layout.tsx`, `globals.css` |
| **Shared files only you change** | `src/shared`, `package.json`, `SPEC.md`, after telling the team |
| **Do not edit** | `src/rules`, `src/server`, `src/app/api`, and Janis's four screens |
| **You depend on** | Swastik's rules, Anika's API, Janis's screens |
| **Waiting on you** | Janis needs task 1.2. Everyone needs task 1.1 |

## Phase 1: Core (push by 31 Dec, 6 pm; live by 9 pm)
- [ ] **1.1 GitHub.** Create the repo, push `main`, add the other three, send them the link.
- [ ] **1.2 Shared look.** Colours, type and spacing in `globals.css`, then `Button`, `Card`, `CopyButton` and
  `StatusLabel` in `src/components/ui`. Labels show the word as well as a colour. *Push this early.*
- [ ] **1.3 Paste screen.** Text box with a character limit (`MAX_MESSAGE_LENGTH`), a "try a sample" button, and a
  notice naming Groq before anything is sent.
- [ ] **1.4 The flow.** Replace the Phase 0 page with real steps. Paste calls `/api/analyse`. Handle loading, errors and
  going back. Pass data to Janis's screens.
- [ ] **1.5 Saving.** Keep the project in browser storage, reuse the result when the same message is pasted, and add
  "Delete everything".
- [ ] **1.6 Deploy.** Connect the repo to Vercel and add the Groq key there.

**Done when:** on a phone, you can paste a message on the live site, see the review, and copy the questions.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Commit screen.** Up to six decisions, highest impact first, answered by tapping an option and then Sure or
  Guessing. Each can be skipped, and so can the step. Do not hint at what the client said.
- [ ] **2.2 Hide the review.** Analysis runs after Paste, but nothing from it shows until Commit is done or skipped.
- [ ] **2.3 Compare the reply.** Build `compareReply`, tests first. No reply on a decision is "still-open". A reply that
  fits no option is "compare".
- [ ] **2.4 Reveal screen.** Paste the reply, call `/api/reply` with decision ids only, and show both sides. Then use
  `mergeReply` to refresh the review, brief and checklist, keeping any text the user edited.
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
