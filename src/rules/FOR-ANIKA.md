# For Anika: using Janis's rules

```ts
import { detectProjectType, labelPoints } from "@/rules";
import { DECISION_LISTS, findDecisions } from "@/rules/decision-lists";
```

All four are ready. Copy this folder over your `src/rules` to try it, but do not commit it. Janis commits it.

## Your four questions
1. **No `decisionId`:** yes, the label is your `statement`. Please keep statements short, because they are shown as a heading.
2. **"modern" twice:** fixed. If a decision such as Visual style looks after the word, your point is linked to it. The
   point's id then becomes `keyword-` plus your id, so do not look points up by your own id afterwards.
3. **Shared quotes and decisions:** both work. Every point must have its own id. If two share one, neither is Confirmed.
4. **Conflicts:** both points become Unclear, and the reason shows both quotes. Code can only see clashes in:
   - number of pages, including a page list against a smaller number
   - rounds of changes, budget amounts, and dates (including "no rush" against a date)

   It compares points with the **same** `decisionId`, so please set it. A page list is also found without one.

## What we need from AI call 1
Code cannot understand every contradiction, such as "I'll send the photos" and "please arrange the photos". Please add
something like this to the prompt: *"If two parts of the message contradict each other, return both points with settled
set to false."* They will then be Unclear.

## Good to know
- `labelPoints(text, ...)`: pass the client's **original** text, the same one your quotes were taken from. A quote that
  does not match its position exactly is dropped.
- Send exactly one check per point. A missing or repeated check makes the point Unclear.
- **Fallback:** `labelPoints(message, "request", [], [], DECISION_LISTS[detectProjectType(message)])` never gives a
  Confirmed point.
- Please run your logo and law firm messages again with this version, and try a Hindi or Hinglish message too.
