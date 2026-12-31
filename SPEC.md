# BriefReady: spec

Source of truth. Read it before starting work, and update it when the plan changes.
Based on the Round 1 submission of 30 December 2026.

## Goal
A freelancer pastes a client's message and gets an editable brief. Each point is Confirmed,
Unclear or Missing. BriefReady also finds what the freelancer was sure of but the client never said.

**Deadline:** finished by midnight at the end of 1 January 2027, submitted on the morning of 2 January.

## Rules that must never break
1. Only the client's words can make a point Confirmed. Confirmed and Unclear always carry an exact quote.
2. The freelancer's answers never enter the brief or checklist, and never change a label.
3. AI reads text. Code decides labels, blind spots, question order and Safe Start.
4. AI may choose what to ask about, but never supplies the answer.
5. Anything unresolved says "To be confirmed".
6. BriefReady never contacts the client.

## Flow
1. **Paste** one message. The AI provider (Groq) is named before anything is sent.
2. **Commit** (optional): up to six tap-to-choose answers, each Sure or Guessing.
   Analysis runs right after Paste, but the review stays hidden until Commit is done or skipped.
3. **Review:** labels and quotes beside the original message.
4. **Ask:** up to three questions, blind spots first, editable and copyable.
5. **Reveal:** paste the client's reply and see where the answers differed.
6. **Start:** editable brief, and a checklist split into "start now" and "wait".

## How a message is processed
1. The server hides phone numbers and emails, keeping the text the same length.
2. AI call 1 (Groq, `openai/gpt-oss-120b`) extracts points with exact quotes.
3. Code finds each quote in the masked text and takes the original wording from the same position.
   No match means the point is rejected.
4. AI call 2 (Groq, `openai/gpt-oss-20b`) sees only the quotes, all in one request, and says what each commits the client to.
5. Code applies the labels. If the two calls disagree, the point is Unclear.
6. Code searches the message for related words before using Missing.
   For unusual projects, the AI picks decisions by id from our own general list. It never writes one.
7. If either AI call fails, rule-based checks run and the screen says the AI review did not run.

The client's reply goes through the same steps, and its quotes are marked as coming from the reply.
Only the client's text is sent to the AI. Code in the browser compares it with the freelancer's answers.

## Technology
Next.js, TypeScript, Tailwind and Vitest, hosted on Vercel. Data stays in the user's browser, with one
delete button. The same message pasted again reuses the saved result. No accounts, database or integrations.

## Changes from the Round 1 plan
Judges compare the build with the plan, so explain these in the Round 2 write-up.

| Change | Why |
|---|---|
| Both AI calls use Groq instead of Gemini | Team decision. Each call uses a different model, so the second check is a separate reading |
| Freelancer answers stay in the browser, not on our server | Stronger privacy, and simpler |
| Reveal makes its own AI calls to read the reply | The plan did not list them |
| Swastik and Janis swapped roles: Swastik has the interface and presentation, Janis has the rules | Team decision before the build started |
| Claude also helps write code | The Round 1 disclosure covered only analysis and the form |

## Build order
Core, Blind Spot Check, Mismatch Reveal, Safe Start, then test and polish. Get a simple version of all
three improvements working before polishing any of them.

## Done means
- Paste to copied questions works on a phone and from the keyboard, in under three minutes
- Every Confirmed point has a correct quote
- Tests cover every rule above
- The site is live and still gives a rule-based review with the AI switched off
- User test run, aiming for 10 client and builder pairs, with the sample size published

## Still open
- Groq plan: free-tier limits are low (one Groq page lists 100 requests a day per model), so check the console before judging
- Request limiting on the live site
- Whether Rounds 2 and 3 are submitted together (assumed yes)
