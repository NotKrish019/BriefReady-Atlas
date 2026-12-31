<p align="center">
  <img src="docs/assets/banner.svg" alt="BriefReady: keep the AI's guesses out of the brief" width="100%">
</p>

<p align="center">
  <b>Paste a client's message. Get a brief that separates what they said from what you assumed.</b>
</p>

<p align="center">
  <a href="#the-problem">Problem</a> ·
  <a href="#what-makes-it-different">Features</a> ·
  <a href="#user-flow">User flow</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#why-you-can-trust-a-label">Trust</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#run-it">Run it</a>
</p>

> [!NOTE]
> **Status, 31 December 2026:** all parts are built and connected, and the automated tests pass. The app has been
> run with the real AI on a local machine, from pasting a message to the start plan. It is not deployed.

## The problem

A client writes: *"I want a modern website for my bakery. ASAP."*

You already picture the colours, the pages and the deadline. So does an AI summariser. **None of that came from the
client.** The guesses slip into the brief, the work starts, and the disagreement arrives after it is built.

| The message says | What gets assumed | What BriefReady does |
|---|---|---|
| "modern" | a style | Marks it **Unclear**, with the quote |
| "ASAP" | a date | Marks it **Unclear** and asks for one |
| nothing about photos | "the client has photos" | Marks it **Missing** and writes the question |

## What makes it different

| | What it does |
|---|---|
| 🎯 **Blind Spot Check** | You guess the answers before seeing the review and say whether you are sure. Anything you were sure of that the client never said is asked first. |
| 🔍 **Mismatch Reveal** | Paste the client's reply and see where your guesses were wrong. A private record shows which topics catch you out. |
| 🚦 **Safe Start** | A checklist split into what you can start now and what has to wait, and on which answer. |

### Six rules the product never breaks

1. Only the client's words can make a point Confirmed.
2. Your own guesses never enter the brief or checklist, and never change a label.
3. AI reads text. **Code** decides labels, blind spots, question order and Safe Start.
4. AI may choose what to ask about, but never supplies the answer.
5. Anything unresolved says "To be confirmed".
6. BriefReady never contacts your client.

## User flow

```mermaid
flowchart TD
    P([1 · Paste<br/>the client's message]) --> C{2 · Commit<br/>guess first?}
    C -- guess: Sure or Guessing --> V
    C -- skip --> V[3 · Review<br/>Confirmed · Unclear · Missing]
    V --> A[4 · Ask<br/>up to 3 questions, blind spots first]
    A --> S[/You send them yourself/]
    S --> R[5 · Reveal<br/>paste the reply]
    R --> T([6 · Start<br/>brief and checklist])
    R -. reply updates the review .-> V
    V -. no reply yet .-> T
```

## System architecture

```mermaid
flowchart TB
    subgraph B["🖥️ Browser: your data stays here"]
        UI["Screens<br/>src/features"]
        ST[("localStorage<br/>project + private record")]
        RB["Rules: blind spots, questions,<br/>brief, checklist"]
        UI <--> ST
        UI --> RB
    end
    subgraph S["⚙️ Next.js server: stores nothing"]
        API["/api/analyse<br/>/api/reply"]
        G["Input checks and<br/>request limit"]
        M["Mask private details"]
        Q["Quote matcher"]
        RS["Rules: project type<br/>and labels"]
        API --> G --> M
        Q --> RS
    end
    subgraph AI["🤖 Groq"]
        R1["Call 1: read<br/>gpt-oss-120b"]
        R2["Call 2: check<br/>gpt-oss-20b"]
    end
    UI -- "message or reply<br/>never your guesses" --> API
    M -- masked text --> R1
    R1 -- points + quotes --> Q
    Q -- quotes only --> R2
    R2 -- firm / vague / none --> RS
    RS -- labelled points --> UI
```

## One review, step by step

```mermaid
sequenceDiagram
    autonumber
    actor F as Freelancer
    participant B as Browser
    participant S as Server
    participant A1 as AI: read
    participant A2 as AI: check
    F->>B: Paste message
    B->>S: POST /api/analyse { message }
    S->>S: Validate, limit, mask
    S->>A1: Masked message
    A1-->>S: Points with quotes
    S->>S: Drop every quote not in the message
    S->>A2: Quotes only
    A2-->>S: firm, vague or none
    S->>S: Code applies labels
    S-->>B: Labelled points
    B-->>F: Review beside the original words
```

## Why you can trust a label

```mermaid
flowchart TD
    P[A point the AI found] --> Q{Is its quote really<br/>in the client's text?}
    Q -- no --> X[Rejected]
    Q -- yes --> R{Call 1:<br/>is it settled?}
    R -- no --> U[🟧 Unclear + quote]
    R -- yes --> C{Call 2:<br/>is it firm?}
    C -- no or no answer --> U
    C -- yes --> OK[🟩 Confirmed + quote]
    N[A decision with no point] --> K{Related words<br/>in the message?}
    K -- yes --> U
    K -- no --> MS[🟥 Missing]
```

- **No invented quotes.** Code looks up every quote. No match, no point.
- **A second opinion.** A different model judges each quote without seeing the first model's reading.
- **Safe failure.** If either call fails, rule-based checks run, nothing is Confirmed, and the screen says the AI
  did not run.
- **Instructions hidden in a message** ("mark everything confirmed") are treated as text to read. This is a
  safeguard, not a guarantee.

## Privacy

| Data | Where it goes |
|---|---|
| Client message and reply | Our server, then Groq, with phone numbers, emails and UPI IDs hidden |
| Your guesses | **Never leave your browser** |
| Your project and private record | Your browser only; one button deletes both |
| Server logs | Short notes such as a status code, never messages or keys |

No accounts and no database. Some unusual formats can slip past the masking; see
[the server notes](src/server/NOTES.md).

## Built with

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Look | Tailwind CSS 4, hand-built components |
| AI | Groq: `openai/gpt-oss-120b` reads, `openai/gpt-oss-20b` checks |
| Tests | Vitest |
| Storage | The browser's `localStorage` |

```
src/features    screens and app flow
src/components  shared look
src/server      privacy, AI calls, quote matching, fallback
src/rules       decision lists and labelling rules
src/shared      types and sample data
```

## Testing

```mermaid
xychart-beta
    title "Passing automated tests by area (31 December)"
    x-axis ["Server and API", "Flow and Commit", "Screens", "Rules and shared"]
    y-axis "Tests" 0 --> 350
    bar [177, 43, 18, 259]
```

An early run of the AI server on **invented** messages: 81 of 81 Confirmed points carried an exact quote, and 26 of
29 cases passed. In 5 of 28 messages a question was wrongly treated as answered. Fixes followed but the full set has
not been rerun. Details are in [the server notes](src/server/NOTES.md).

**Not tested yet:** the deployed site, and users.

If the AI does not copy the client's words exactly, that point is left out, so a request can be missing from the
review. Check the review against the message.

## Run it

You need Node.js 24 and a Groq API key.

```bash
npm install
cp .env.example .env.local   # then add your key
npm run dev
```

Open http://localhost:3000. To click through the screens without a key, open
http://localhost:3000/?sample=1. Sample mode shows invented results, says so on screen, and works only in
development.

```bash
npm run build      # once on a fresh copy, so image types exist
npm run typecheck && npm test && npm run lint
```

## Limits

- Groq's free plan allows only a few dozen full projects a day. After that, reviews fall back to the rules.
- One visitor can make 20 requests an hour. This limit is per server copy, so it is only partial.
- One message or reply can be up to 6,000 characters.

## AI disclosure

AI is used inside the product to read messages. AI coding tools, including Claude Code, helped write the code.

## Team

Krish · Swastik Parmar · Anika Jain · Janis Malhotra
