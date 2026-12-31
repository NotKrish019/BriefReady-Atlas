# Swastik: interface and presentation

**You build** the shared look and the screens people came for: the review, the questions, the brief and the checklist.
You also lead the demo video, slides and submission document.

| | |
|---|---|
| **Your folders** | `src/features/review`, `questions`, `brief`, `checklist`; `src/components/ui`; `src/app/globals.css`; `docs/submission` |
| **Do not edit** | Anything else. Paste, Commit, Reveal and the app flow are Krish's, `src/rules` is Janis's, `src/server` is Anika's |
| **You depend on** | Nobody. Every screen can be built with sample data |
| **Waiting on you** | Krish needs task 1.1 for the other screens, and your four screens to connect the flow |

Run `npm run dev` and your work appears at http://localhost:3000. Your screens show the data they are given and report
what the user does through `onChange`. They never call the server, save data or decide a label.
Keep the inputs of each screen as they are. If you need another one, ask Krish.

## Phase 1: Core (push by 31 Dec, 6 pm)
- [ ] **1.1 Shared look.** Colours, type and spacing in `globals.css`, then `Button`, `Card`, `CopyButton`, `StatusLabel`
  and a step indicator in `src/components/ui`. Labels show the word as well as a colour. *Push this early.*
- [ ] **1.2 Review.** The original message beside the points, stacked on a phone. Confirmed and Unclear show the quote, and
  Unclear shows the reason. When `mode` is `"rules-only"`, say clearly that the AI review did not run.
- [ ] **1.3 Questions.** Up to three, in order, editable, with one button to copy them all as a message ready to send.
- [ ] **1.4 Brief.** Every field is editable. Empty ones show "To be confirmed" (`TO_BE_CONFIRMED`). Edited text is marked
  "Your edit" and is never shown as the client's words. Add a copy button.
- [ ] **1.5 Checklist.** Editable tasks with a copy button.

**Done when:** all four screens work with the sample data at phone size, using only the keyboard.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Blind spots.** Mark them in the questions, with a short reason: "You were sure, but the client never said this."
- [ ] **2.2 Safe Start.** Split the checklist into "Start now" and "Wait", and name the answer each waiting task needs. The
  screen gets only decision ids, so ask Krish to pass the names too.
- [ ] **2.3 Quote highlights.** Selecting a point highlights its exact words in the message, using `start` and `end`. Show
  whether a quote came from the first message or the reply, and highlight only the text it belongs to.
- [ ] **2.4 Accessibility.** Check keyboard use, focus outlines, contrast, 200% zoom and screen reader labels. Announce
  "Copied" to screen readers.

**Done when:** a new person can use your screens without help, and nothing depends on colour alone.

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 Test Krish's work:** Paste, Commit and Reveal, including going back, skipping and reloading.
- [ ] **3.2 Demo video.** Record the live site after 6 pm, when features stop changing. Show one blind spot from start
  to finish.
- [ ] **3.3 Slides or report** covering the problem, users, solution, workflow, technology and impact.
- [ ] **3.4 Submission document:** test evidence, privacy, security, accessibility, known limits, roadmap, services used,
  use of Claude, changes from the Round 1 plan, and each person's contribution. Use only real numbers.

## Prompt for each task
> I am Swastik. Start task 1.2 in docs/tasks/SWASTIK.md. Use the sample data, build for phones first, and show me the result in the browser at phone and laptop sizes.

## Be ready to explain
How the screens keep the client's words, the user's edits and unanswered questions apart.
