# Testing Swastik's screens (task 3.2)

**Status: all 14 steps passed.** Tested by Claude on 31 December 2026, at Janis's request, in a real browser at phone (375 px)
and laptop (1366 px) sizes. Steps 1 to 11 and 14 used Swastik's screens with Janis's rules. Steps 12 and 13 used the whole
app at phone size, with the sample answers in place of the AI. No real phone or screen reader was used, and Google Fonts
were switched off.

| # | Screen | Do this | It should | Result |
|---|---|---|---|---|
| 1 | Review | Open the sample | Show each label as a word, not only a colour | Pass |
| 2 | Review | Read a Confirmed and an Unclear point | Show the client's exact quote, and a reason for Unclear | Pass |
| 3 | Review | Switch the AI off | Say clearly that the AI review did not run | Pass |
| 4 | Questions | Open the sample | Show three questions, with the photo question first and marked as a blind spot | Pass |
| 5 | Questions | Edit one, then copy all | Paste the edited text, in the same order | Pass |
| 6 | Brief | Open the sample | Show "To be confirmed" for ordering, photos and deadline | Pass |
| 7 | Brief | Edit a confirmed field | Mark it "Your edit" and stop showing it as the client's words | Pass |
| 8 | Brief | Copy, then paste elsewhere | Include every field, with "To be confirmed" where nothing is known | Pass |
| 9 | Checklist | Open the sample | Put item cards under "Start now" and cake photos under "Wait" | Pass |
| 10 | Checklist | Read the waiting task | Name the answer it needs, not an id such as `photo-supplier` | Pass |
| 11 | Checklist | Edit a task, then copy | Paste the edited text | Pass |
| 12 | All (with Krish's saving) | Edit something, then reload | Keep the edit | Pass |
| 13 | All (with Krish's Reveal) | Edit something, then add the client's reply | Keep the edit and update the rest | Pass |
| 14 | All | Clear a field completely | Not crash, and not show it as confirmed | Pass |

Also passed: keyboard only with a visible focus, no sideways scrolling at 320 px and 200% zoom, very long words, and no
browser errors.
The requests the browser sent held none of the freelancer's answers or edits.

## Found and fixed
Four small things were found in the first round, and Swastik has fixed them: copying an empty checklist, a sentence shown
twice in Review, a missing "(my edit)" in the copied checklist, and two tasks with the same name for screen readers. Krish
passes `mode` to `QuestionList` and `decisions` to `Checklist`.
