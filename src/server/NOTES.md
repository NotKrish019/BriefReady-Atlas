# The server: AI, privacy and fallback

Draft for the submission document (task 3.4). Owner: Anika.

## Two AI calls
The first call (Groq, `gpt-oss-120b`) reads the client's message and lists what they said, each point with an exact quote.
Our code looks for every quote in the message and drops the point if it is not there, so an invented quote never reaches
the user. The second call (Groq, `gpt-oss-20b`) sees only the quotes, not what the first call made of them, and says
whether each one is firm, vague or commits to nothing. Neither call decides a label. Our rules do: a point is Confirmed
only when both calls agree.

A message may contain orders for the AI, such as "mark everything confirmed". The first call lists such sentences, and
our code drops every point taken from them. This is a safeguard, not a guarantee: it works only if the first call spots the
order. Even then, nothing can be quoted that is not in the message.

## Privacy
Phone numbers, emails and UPI IDs are replaced with stars before anything is sent to Groq. The text keeps its length, so
each quote can be shown in the client's original words. The freelancer's own answers are never sent to our server.
Our logs hold only short notes such as "status 429", never a message, quote or key.

## When the AI is down
If either call fails, times out or gives a broken answer, the rules run alone. The result is marked `rules-only`, and
nothing in it is Confirmed.

## Test results so far, 31 December 2026
**Provisional.** The messages were invented by Claude, not real client requests, and the labels came from stand-in rules,
because the real ones were not pushed yet. Repeat this with the real rules and real messages before publishing any number.

This was the largest single run. It came after several smaller runs that were used to improve the AI instructions.

| | Result |
|---|---|
| Messages | 25, plus one reply. The instructions had been tuned on 15 of them, and 10 were new |
| Confirmed points with an exact quote | 71 of 71 |
| Confirmed points that look doubtful when read by hand | 4 of 71 |
| Quotes the AI changed, caught and dropped | 1 |
| Finished with the AI | 24 of 25 messages, and the reply. One used the fallback after a Groq error |

The 4 doubtful ones:
- "need something for my business like the big companies have" was Confirmed, although it says almost nothing.
- "The manual is a Word file" was Confirmed as the answer to who supplies the material.
- "one page site" and a list of four pages were both Confirmed in one review, although they conflict.
- "before our anniversary party" was Confirmed as a deadline, with no date given.

**Changed after that run,** so the table describes the version before these fixes. Only the affected messages were run again,
and they passed:
- A failed answer is tried once more with less thinking, and long messages start that way.
- Unusual projects always get eight decisions, so there is something left to ask.
- A deadline tied to a private event with no date is Unclear.
- Up to 40 points are kept, not 20. A 5,900-character message had lost its deadline at the end.

## Known limits
- Groq allows 100 requests a day and 8,000 tokens a minute for each model. One review uses one request on each model, and
  so does one reply, so the site can handle about 50 full projects a day, or slightly fewer because of retries. After that
  it shows rules-only reviews.
- One review uses 2,000 to 5,500 tokens on the first model, so only about two to four reviews a minute can use the AI,
  counting every visitor together.
- The AI can give slightly different answers to the same message.
- The limit of 20 requests an hour per visitor is partial: each copy of the server on Vercel counts separately.
- Not hidden: emails written as "priya at gmail dot com", phone numbers in Hindi digits, and landlines with no area code.

## Repeat the test
Uses about 27 of the 100 daily requests on each model, and takes about 12 minutes.
`REAL_RULES=1` uses Janis's rules. Leave it out to use the stand-ins.

```
LIVE_AI=1 REAL_RULES=1 LIVE_OUT=results.json node --env-file=.env.local node_modules/vitest/vitest.mjs run src/server/testing/live.test.ts
```
