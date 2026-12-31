# Swastik: all UI

**You build** everything the user sees: the shared look and all seven screens, from Paste to the final checklist.

| | |
|---|---|
| **Your folders** | `src/features/paste`, `commit`, `review`, `questions`, `reveal`, `brief`, `checklist`; `src/components/ui`; `src/app/globals.css` and `layout.tsx` |
| **Do not edit** | Anything else. `src/features/app-shell` is Krish's, `src/rules` is Janis's, `src/server` is Anika's |
| **You depend on** | Nobody. Every screen can be built with sample data |
| **Waiting on you** | Krish connects your screens, so push each one as soon as it works |

Run `npm run dev` and your work appears at http://localhost:3000. Your screens show the data they are given and report
what the user does through `onSubmit`, `onDone` or `onChange`. They never call the server, save data or decide a label.
Keep the inputs of each screen as they are. If you need another one, ask Krish.

## Phase 1: Core (push by 31 Dec, 6 pm)
Build in this order, because the core needs all of these screens.
- [ ] **1.1 Shared look.** Colours, type and spacing in `globals.css`, then `Button`, `Card`, `CopyButton`, `StatusLabel`
  and a step indicator in `src/components/ui`. Labels show the word as well as a colour.
- [ ] **1.2 Paste.** Text box with a character limit (`MAX_MESSAGE_LENGTH`), a "try a sample" button, a notice naming Groq
  before anything is sent, and clear loading and error states.
- [ ] **1.3 Review.** The original message beside the points, stacked on a phone. Confirmed and Unclear show the quote, and
  Unclear shows the reason. When `mode` is `"rules-only"`, say clearly that the AI review did not run.
- [ ] **1.4 Questions.** Up to three, in order, editable, with one button to copy them all as a message ready to send.
- [ ] **1.5 Brief.** Every field is editable. Empty ones show "To be confirmed" (`TO_BE_CONFIRMED`). Edited text is marked
  "Your edit" and is never shown as the client's words. Add a copy button.
- [ ] **1.6 Checklist.** Editable tasks with a copy button.

**Done when:** these five screens work with the sample data at phone size, using only the keyboard.

## Phase 2: Improvements (push by 1 Jan, 12 noon)
- [ ] **2.1 Commit.** Up to six decisions (`MAX_COMMIT_QUESTIONS`), highest impact first. The user taps an option, then
  Sure or Guessing. Each can be skipped, and so can the whole step. Do not hint at what the client said.
- [ ] **2.2 Reveal.** A box for the client's reply, then the user's answer beside the client's words for each decision.
  Make a wrong Sure answer stand out. "compare" means the user judges it themselves.
- [ ] **2.3 Blind spots.** Mark them in the questions, with a short reason: "You were sure, but the client never said this."
- [ ] **2.4 Safe Start.** Split the checklist into "Start now" and "Wait", and name the answer each waiting task needs. The
  screen gets only decision ids, so ask Krish to pass the names too.
- [ ] **2.5 Quote highlights.** Selecting a point highlights its exact words in the message, using `start` and `end`. Show
  whether a quote came from the first message or the reply, and highlight only the text it belongs to.
- [ ] **2.6 Accessibility.** Check keyboard use, focus outlines, contrast, 200% zoom and screen reader labels. Announce
  "Copied" to screen readers.

**Done when:** a new person can use every screen without help, and nothing depends on colour alone.

## Phase 3: Test and finish (1 Jan)
- [ ] **3.1 Real devices.** Go through the live site on a phone and a laptop, and fix what looks or feels wrong.
- [ ] **3.2 Test Krish's work:** the app flow, going back, skipping Commit, reloading and "Delete everything".
- [ ] **3.3 Clean up.** Delete `Placeholder.tsx` once nothing uses it.
- [ ] **3.4 Write half a page** on the design and accessibility choices, add screenshots, and give it to Janis.

## Prompt for each task
> I am Swastik. Start task 1.2 in docs/tasks/SWASTIK.md. Use the sample data, build for phones first, and show me the result in the browser at phone and laptop sizes.

## Be ready to explain
How the screens keep the client's words, the user's edits and unanswered questions apart.
