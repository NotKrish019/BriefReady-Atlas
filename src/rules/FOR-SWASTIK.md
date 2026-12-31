# For Swastik: using Janis's rules in your screens

You can keep building with `src/shared/sample.ts`. The real rules return the same shapes. Krish passes the results to your
screens, so you never call the rules yourself.

## What each screen gets
| Screen | What to show | Watch out for |
|---|---|---|
| Review | Label, quote, and the reason for Unclear | A label can be a full sentence, so let it wrap. A quote can be one word, and two points can share one quote |
| Questions | Up to three, already in the right order | There may be none. Do not sort them again. Text is under 90 characters in our lists |
| Brief | Confirmed fields first, then open ones | `value: null` means "To be confirmed", and there is no quote |
| Checklist | "Start now" and "Wait" groups | Either group can be empty. One task can wait for **several** answers |

## Suggested wording
- **Blind spot:** "You were sure, but the client never said this."
- **Blind spot when `mode` is `"rules-only"`:** "You were sure, but we couldn't find this in the message. Please check."
  Without the AI, our word search can miss unusual wording.
- **Waiting task:** "Waiting for: Who supplies photos, Deadline"
- **AI off:** "The AI review did not run. These results come from a simple word check, so please read the message yourself."
- **No tasks yet:** "Nothing is confirmed yet, so there is nothing safe to start." With the AI off, this is always the case.

## Ask Krish for two things
1. **Decision names for the checklist.** `waitingOn` holds ids such as `web-photo-supplier`. The names are in
   `decisions`, as `label`, but `Checklist` does not receive them yet.
2. **Edits after the client's reply.** An open brief field uses the decision's id. Once the reply settles it, the field
   gets the new point's id. If the user had typed in that field, matching by id alone will lose their text.

## For the submission document (your task 3.4)
**Explanation:** use `HOW-IT-WORKS.md`. It is half a page and ready to paste.

**Test evidence, as of 31 December 2026:**
- 256 automated tests cover the rules, and all pass.
- 175 combinations of freelancer answers never changed the labels, brief or checklist.
- 2,000 random reviews kept the main rules, including exact quotes and no Confirmed label unless both AI checks agree.
- 26 invented messages were used to check Safe Start. The check found a real fault, which was fixed. In the last new round,
  none of 16 tasks was wrongly marked "start now". Details are in `SAFE-START-CHECK.md`.

**Please do not claim:**
- that this is an accuracy score. The messages were invented by Claude, not written by real clients.
- that the final version was tested with the real AI. Anika ran an earlier version on 31 December and found three unsafe
  tasks, which were fixed. The fixed version still needs a run.
- that Safe Start was checked by hand by a person. Claude checked it at Janis's request.

**Use of Claude:** Claude wrote the rules, tests and these notes for Janis's part, at Janis's request.
