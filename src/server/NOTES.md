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
**Provisional.** The messages were invented by Claude, not real client requests, and the AI instructions were improved using
these same messages. Repeat this with real messages before publishing any number.

One run with the real AI and Janis's real rules:

| | Result |
|---|---|
| Messages | 28, plus one reply |
| Passed our live tests | 26 of 29 |
| Finished with the AI | 27 of 29. Two used the fallback after a Groq error |
| Confirmed points with an exact quote | 81 of 81 |
| Messages where a question was wrongly treated as answered | 5 of 28, found by reading the results |

**What went wrong, and the fix:**
- "Show our two doctors" counted as the answer to how many pages, so we would not have asked. The AI may now link a quote
  to a decision only if it settles it.
- "want a modern website" was Confirmed. Code now makes a point Unclear if its statement repeats a word of taste.
- One invented category name made Groq reject a whole answer. Code now accepts it as a plain requirement.
- The next message hit the limit for the minute. We now wait and try again if Groq says the wait is 8 seconds or less.

**Not fully retested.** After the fixes, 3 of the affected messages were run again and passed. Three more (charity,
translation, resort) could not run, because Groq's allowance for the day was used up. The full set must be repeated.

An earlier run with stand-in rules passed 27 of 27, with 99 of 99 exact quotes.

## Check of Janis's rules (task 3.3)
Run on 26 reviews from the real AI, before the fixes above. Labels, blind spots, the three questions, the brief and joining
the sample reply to the review all worked. Safe Start marked three tasks "start now" that look unsafe:
- Logo: "two or three options" and "vector files wanted", while the kind of logo and its style were still open.
- Law firm: "5 page website for law firm", while the text, the photos and how customers order were still open.

**Checked again after Janis's fix:** all three now wait, on the same saved AI reviews. The logo and law firm messages were
also run again with the real AI and passed.

That check found one more fault, on our side. "I don't think we need online payment" settled how customers order, although
it only rules out one way. Code now lets a plain no settle a question only if the question has two answers, or an answer
that is itself a no, such as "No fixed date".

## Known limits
- Groq's free plan allows 100 requests, 200,000 tokens and 8,000 tokens a minute for each model. The tokens run out first.
  They are counted for the whole Groq organisation, so a second key in the same one adds nothing.
- One review uses 3,000 to 5,000 tokens on the first model and one reply about 2,300. That is roughly 35 full projects a day
  and two reviews a minute, counting every visitor and our own tests. After that the site shows rules-only reviews.
- The AI can give slightly different answers to the same message.
- The limit of 20 requests an hour per visitor is partial: each copy of the server on Vercel counts separately.
- Not hidden: emails written as "priya at gmail dot com", phone numbers in Hindi digits, and landlines with no area code.

## Repeat the test
Uses about 100,000 tokens, which is half of a day's allowance on the first model, and takes about 14 minutes. Never run it
shortly before judging, because the live site shares that allowance. `REAL_RULES=1` uses Janis's rules. Leave it out to use
the stand-ins.

```
LIVE_AI=1 REAL_RULES=1 LIVE_OUT=results.json node --env-file=.env.local node_modules/vitest/vitest.mjs run src/server/testing/live.test.ts
```
