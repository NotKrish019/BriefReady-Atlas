# Testing Swastik's screens (task 3.2)

**Status: 12 of 14 steps passed. Steps 12 and 13 need Krish's saving and Reveal parts.** Tested by Claude on 31 December 2026,
at Janis's request, with Swastik's screens and Janis's rules running together in a real browser. Phone (375 px) and laptop
(1366 px) sizes, sample and made-up data. No real phone or screen reader was used, and Google Fonts were switched off.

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
| 10 | Checklist | Read the waiting task | Name the answer it needs, not an id such as `photo-supplier` | Pass, if Krish passes `decisions` |
| 11 | Checklist | Edit a task, then copy | Paste the edited text | Pass |
| 12 | All (with Krish's saving) | Edit something, then reload | Keep the edit | Not tested yet |
| 13 | All (with Krish's Reveal) | Edit something, then add the client's reply | Keep the edit and update the rest | Not tested yet |
| 14 | All | Clear a field completely | Not crash, and not show it as confirmed | Pass |

Also passed: keyboard only with a visible focus, no sideways scrolling at 320 px and 200% zoom, very long words, and no
browser errors.

## Small things for Swastik
1. **Checklist:** if every task is emptied, "Copy checklist" still says "Copied" but clears the clipboard. Hide the button
   when there is nothing to copy, as Questions already does.
2. **Review:** a point with no decision shows the same sentence twice, because its label is its statement. Hide the
   statement when `point.statement === point.label`.
3. **Checklist:** a copied task that was edited has no "(my edit)", but the brief does. Add it so both work the same way.
4. **Checklist:** both groups start at "Task 1", so a screen reader user hears two fields with the same name.

## For Krish
Pass `mode` to `QuestionList` and `decisions` to `Checklist`. Both are optional, so nothing fails if they are forgotten, but
the screens then claim too much with the AI off, and cannot name the answers a task waits for.
