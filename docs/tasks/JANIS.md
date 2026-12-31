# Janis: results screens and presentation

**You build** the screens people came for: the review, the questions, the brief and the checklist. You also lead the demo
and slides.

| | |
|---|---|
| **Your folders** | `src/features/review`, `questions`, `brief`, `checklist` |
| **Also yours** | New files in `docs/` for the submission, such as `docs/submission/` |
| **Do not edit** | Anything else. `src/components/ui` and `globals.css` are Krish's, so ask for changes there |
| **You depend on** | Krish's shared look (task 1.2). Start with plain elements and switch when it is pushed |
| **Waiting on you** | Krish needs your screens to connect the flow |

All four screens already receive sample data, so run `npm run dev` and your work appears at http://localhost:3000.
Your screens show data and report edits through `onChange`. They never call the server or decide a label.

## Phase 1: Core (push by 31 Dec, 6 pm)
- [ ] **1.1 Review screen.** The original message beside the points, stacked on a phone. Each point shows its label in
  words and colour. Confirmed and Unclear show the quote. Unclear shows the reason.
- [ ] **1.2 Quote highlights.** Selecting a point highlights its exact words in the message, using `start` and `end`.
- [ ] **1.3 Questions.** Up to three, in order, editable, with one button to copy them all as a message ready to send.
- [ ] **1.4 Brief.** Every field is editable. Empty ones show "To be confirmed" (`TO_BE_CONFIRMED`). Edited text is marked
  "Your edit" and is never shown as the client's words. Add a copy button.
- [ ] **1.5 Checklist.** Editable tasks with a copy button.
- [ ] **1.6 No-AI notice.** When `mode` is `"rules-only"`, say clearly that the AI review did not run.

**Done when:** all four screens work with the sample data on a phone-sized window, using only the keyboard.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Blind spots.** Mark them in the questions, with a short reason: "You were sure, but the client never said this."
- [ ] **2.2 Safe Start.** Split the checklist into "Start now" and "Wait", and name the answer each waiting task needs. If
  you need the decision names, ask Krish to pass them to you.
- [ ] **2.3 Reply quotes.** Show whether a quote came from the first message or the reply. Highlight only the message it
  belongs to.
- [ ] **2.4 Accessibility.** Check keyboard use, focus outlines, contrast, 200% zoom and screen reader labels. Announce
  "Copied" to screen readers.

**Done when:** a new person can use the screens without help, and nothing depends on colour alone.

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 Test Krish's work:** Paste, Commit and Reveal, including going back, skipping and reloading.
- [ ] **3.2 Demo video.** Record the live site after 6 pm, when features stop changing. Show one blind spot from start
  to finish.
- [ ] **3.3 Slides or report** covering the problem, users, solution, workflow, technology and impact.
- [ ] **3.4 Submission document:** test evidence, privacy, security, accessibility, known limits, roadmap, services used,
  use of Claude, changes from the Round 1 plan, and each person's contribution. Use only real numbers.

## Prompt for each task
> I am Janis. Start task 1.1 in docs/tasks/JANIS.md. Use the sample data, build for phones first, and show me the result in the browser at phone and laptop sizes.

## Be ready to explain
How the screens keep the client's words, the user's edits and unanswered questions apart.
