# Submission notes (rounds 2 and 3)

Text to reuse in the write-up. The README no longer carries the AI disclosure or the known limits, and the
rounds ask for both.

## AI models, services and tools
- Groq API: `openai/gpt-oss-120b` reads the message, `openai/gpt-oss-20b` checks each quote.
- Claude, an AI assistant, helped analyse the problem statement, build the request form and write code.
- Next.js, React, TypeScript, Tailwind CSS and Vitest. Hosted on Vercel. No database, accounts or integrations.

## Changes from the Round 1 plan
See the table in `SPEC.md`.

## Known limitations
- If the AI does not copy the client's words exactly, that point is left out, so a request can be missing.
- Free AI limits are low. When the AI is unavailable the app runs simple rule checks and says so.
- The request limit is kept in memory on each server, so it is only partial protection.
- Some words are matched too widely, for example "myself" in "I will send the photos myself".
- Projects live in one browser. There is no sync between devices.
- Rules and word lists are mainly English.

## Roadmap
1. Recover points the AI misquotes.
2. Run the planned test with at least 10 client and builder pairs, and publish the sample size.
3. A shared request limit and a paid AI plan for real clients.
4. More project types and languages.

## Still to do by people
- User test (none run yet, so no result may be claimed).
- Recorded demo and slides.
