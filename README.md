# BriefReady

**Keep the AI's guesses out of the brief. Catch your own, too.**

A client writes: *"I want a modern website for my bakery. ASAP."*
You already have a picture in your head. So does the AI. Neither came from the client.

BriefReady turns a client's message into an editable brief where every point is **Confirmed**, **Unclear** or
**Missing**, and every Confirmed or Unclear point carries the client's exact words.

> **Status, 31 December 2026:** the screens, the app flow and the AI server are built. The labelling rules are
> still being added, so real messages are not reviewed yet. The site is not deployed.

## Why it is different

Summarising a message is easy. The hard part is knowing what you made up.

| | What it does |
|---|---|
| **Blind Spot Check** | Before seeing the review, you guess the answers and say whether you are sure. Anything you were sure of that the client never said is asked first. |
| **Mismatch Reveal** | Paste the client's reply and see where your guesses were wrong. |
| **Safe Start** | A checklist split into what you can start now and what has to wait, and on which answer. |

## How it works

1. **Paste** the client's message.
2. **Commit** (optional): quick tap-to-choose guesses, each marked Sure or Guessing.
3. **Review:** every point, labelled, beside the original message.
4. **Ask:** up to three questions, editable and ready to copy.
5. **Reveal:** compare the client's reply with your guesses.
6. **Start:** your brief and checklist.

## Six rules the product never breaks

1. Only the client's words can make a point Confirmed.
2. Your own guesses never enter the brief or checklist, and never change a label.
3. AI reads text. Code decides labels, blind spots, question order and Safe Start.
4. AI may choose what to ask about, but never supplies the answer.
5. Anything unresolved says "To be confirmed".
6. BriefReady never contacts your client.

## Why you can trust a label

```mermaid
flowchart LR
    M[Client message] --> H[Hide phone numbers,<br/>emails, UPI IDs]
    H --> R[AI call 1: read<br/>points with quotes]
    R --> Q{Is the quote really<br/>in the message?}
    Q -- no --> D[Point rejected]
    Q -- yes --> C[AI call 2: check<br/>sees only the quotes]
    C --> L[Code decides the label]
```

- **No invented quotes.** Code looks up every quote in the message. No match, no point.
- **A second opinion.** A different model judges each quote without seeing the first model's answer. If the two
  disagree, the point is Unclear.
- **The AI can fail safely.** If either call fails, rule-based checks run instead, nothing is marked Confirmed,
  and the screen says the AI did not run.

## Privacy

- No accounts and no database. Your project is saved in your browser, and one button deletes it.
- Your guesses never leave your browser.
- Phone numbers, emails and UPI IDs are hidden before text reaches the AI provider, [Groq](https://groq.com).
  Some unusual formats can slip through; see [the server notes](src/server/NOTES.md).

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Vitest. The AI calls use `openai/gpt-oss-120b` to read and
`openai/gpt-oss-20b` to check, both on Groq.

```
src/features   screens and app flow
src/components shared look
src/server     privacy, AI calls, quote matching, fallback
src/rules      decision lists and labelling rules
src/shared     types and sample data
```

## Run it

You need Node.js 24 and a Groq API key.

```bash
npm install
cp .env.example .env.local   # then add your key
npm run dev
```

Open http://localhost:3000. To click through the screens without a key, open
http://localhost:3000/?sample=1. Sample mode shows invented results, says so on screen, and only works in
development.

```bash
npm test && npm run typecheck && npm run lint
```

## Testing and limits

- Automated tests cover quote matching, privacy masking, request limits, the fallback and the app flow.
- The AI server was tried on invented messages only. Results and failures are in
  [the server notes](src/server/NOTES.md). Real client messages have not been tested yet.
- No user tests have been run yet.
- Groq's free plan allows only a few dozen full projects a day. After that, reviews fall back to the rules.

## AI disclosure

AI is used inside the product to read messages, and AI coding tools, including Claude Code, helped write the code.

## Team

Krish, Swastik Parmar, Anika Jain and Janis Malhotra.
