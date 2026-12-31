<p align="center">
  <a href="https://briefready-self-omega.vercel.app"><img src="docs/submission/media/hero.webp" alt="BriefReady: know what your client actually said. A laptop shows a review with 3 Confirmed, 3 Unclear and 8 Missing points." width="100%"></a>
</p>

<h3 align="center">
  Keep the AI&rsquo;s guesses out of the brief. Catch yours too.
</h3>

<p align="center">
  Paste a client&rsquo;s message. Get an editable brief where every point is <b>Confirmed</b>, <b>Unclear</b> or <b>Missing</b>,<br>
  with their exact words as proof.
</p>

<p align="center">
  <a href="https://briefready-self-omega.vercel.app"><img src="docs/submission/media/btn-live.webp" alt="Try it live" height="58"></a>
  &nbsp;&nbsp;
  <a href="https://cdn.jsdelivr.net/gh/NotKrish019/BriefReady-Atlas@22c8264/docs/submission/media/briefready-launch.mp4"><img src="docs/submission/media/btn-film.webp" alt="Watch the film" height="58"></a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0D1420?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-3EC5FE?style=flat-square&logo=react&logoColor=0D1420">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-0D1420?style=flat-square&logo=typescript&logoColor=FFE14D">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-3EC5FE?style=flat-square&logo=tailwindcss&logoColor=0D1420">
  <img alt="Groq Dual-Model" src="https://img.shields.io/badge/Groq-Dual--Model-FFE14D?style=flat-square">
  <img alt="522 Tests Passing" src="https://img.shields.io/badge/Vitest-522_Passing-7FE3AB?style=flat-square&logo=vitest&logoColor=0D1420">
  <img alt="Zero Accounts" src="https://img.shields.io/badge/Privacy-Zero_Accounts-FD6093?style=flat-square">
</p>

<p align="center">
  <a href="#the-problem"><b>Problem</b></a> &nbsp;&middot;&nbsp;
  <a href="#see-it-work"><b>See it work</b></a> &nbsp;&middot;&nbsp;
  <a href="#seven-small-steps"><b>Steps</b></a> &nbsp;&middot;&nbsp;
  <a href="#what-makes-it-different"><b>Features</b></a> &nbsp;&middot;&nbsp;
  <a href="#why-you-can-trust-a-label"><b>Trust</b></a> &nbsp;&middot;&nbsp;
  <a href="#system-architecture"><b>Architecture</b></a> &nbsp;&middot;&nbsp;
  <a href="#privacy"><b>Privacy</b></a> &nbsp;&middot;&nbsp;
  <a href="#testing"><b>Testing</b></a> &nbsp;&middot;&nbsp;
  <a href="#run-it"><b>Run it</b></a>
</p>

<p align="center">
  <a href="https://cdn.jsdelivr.net/gh/NotKrish019/BriefReady-Atlas@22c8264/docs/submission/media/briefready-launch.mp4"><img src="docs/submission/media/film-preview.webp" alt="Short looping preview of the BriefReady film: a laptop opens, a message is typed, result cards lift off the screen, and seven phones show the seven steps" width="100%"></a>
</p>

<p align="center">
  <sub><b><a href="https://cdn.jsdelivr.net/gh/NotKrish019/BriefReady-Atlas@22c8264/docs/submission/media/briefready-launch.mp4">Watch the full film with sound</a></b> (46 seconds). The screens and results come from a real run of the app with live Groq AI,<br>on a bakery message we made up. The laptop and phones are 3D models.</sub>
</p>

> [!NOTE]
> **Status &middot; 1 January 2027:** All seven screens, the two-model Groq review, quote checking and the rules are built and connected. **522 automated tests pass**, and the full app has run with real Groq AI on our own computers. The [live site](https://briefready-self-omega.vercel.app) does not have its AI keys yet, so it shows the simpler rules-only review and says so. *Not yet tested with people outside the team.*

---

## The problem

A client writes:

> *"I want a modern website for my bakery. ASAP."*

You already picture the colours, the pages, and the deadline. So does a normal AI summariser. **None of that came from the client.** The guesses slip into the brief, work begins, and the disagreement hits after it is built.

| The message says | What usually gets assumed | What BriefReady does |
|---|---|---|
| `"modern"` | A specific visual style | Marks it **Unclear**, highlighting their exact words |
| `"ASAP"` | A firm delivery date | Marks it **Unclear** and asks for a real date |
| *(nothing about photos)* | "The client has photos ready" | Marks it **Missing** and puts the question in your ask list |

---

## See it work

<table align="center">
  <tr>
    <td align="center" width="50%">
      <img src="docs/submission/media/clip-guess.webp" alt="On a phone, the freelancer picks Pay online and marks it Sure" width="100%"><br>
      <b>You guess first</b><br>
      <sub>Say what you think the client wants, and how sure you are.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/submission/media/clip-exact.webp" alt="Cards for 3 Confirmed, 3 Unclear and 8 Missing lift off the laptop, followed by two cards with the client's exact quotes" width="100%"><br>
      <b>See what they really said</b><br>
      <sub>Every Confirmed point carries the client&rsquo;s exact words.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/submission/media/clip-reveal.webp" alt="A card reads: You were sure. They said something else. The guess was Pay online, the client replied: The form should just send us an enquiry." width="100%"><br>
      <b>Catch your blind spot</b><br>
      <sub>You were sure it was &ldquo;Pay online&rdquo;. They only wanted an enquiry form.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/submission/media/clip-brief.webp" alt="Brief fields lift off the laptop. Six are filled with client quotes and three say To be confirmed" width="100%"><br>
      <b>Get an honest brief</b><br>
      <sub>What is known is filled in. The rest says &ldquo;To be confirmed&rdquo;.</sub>
    </td>
  </tr>
</table>

---

## Seven small steps

<p align="center">
  <img src="docs/submission/media/steps.webp" alt="Seven phones showing the seven steps: Paste, Commit, Review, Ask, Reveal, Brief and Start" width="100%">
</p>

**No login. No database.** Your project stays in your browser. Only the client&rsquo;s text goes out for the AI review, with phone numbers, emails and UPI IDs hidden first.

<table align="center">
  <tr>
    <td align="center" width="25%">
      <img src="src/components/ui/illustrations/paste.webp" width="130" alt="Paste screen illustration"><br>
      <b>1 &middot; Paste</b><br>
      <sub>Drop the message. Groq is named clearly before sending.</sub>
    </td>
    <td align="center" width="25%">
      <img src="src/components/ui/illustrations/commit.webp" width="130" alt="Commit screen illustration"><br>
      <b>2 &middot; Commit</b><br>
      <sub>Optional: guess up to 6 answers &amp; mark <i>Sure</i> or <i>Guessing</i>.</sub>
    </td>
    <td align="center" width="25%">
      <img src="src/components/ui/illustrations/review.webp" width="130" alt="Review screen illustration"><br>
      <b>3 &middot; Review</b><br>
      <sub>Tap a point card to highlight the exact words in the message.</sub>
    </td>
    <td align="center" width="25%">
      <img src="src/components/ui/illustrations/questions.webp" width="130" alt="Questions screen illustration"><br>
      <b>4 &middot; Ask</b><br>
      <sub>Up to 3 editable questions, blind spots first. One-tap copy.</sub>
    </td>
  </tr>
</table>
<table align="center">
  <tr>
    <td align="center" width="33%">
      <img src="src/components/ui/illustrations/reveal.webp" width="130" alt="Reveal screen illustration"><br>
      <b>5 &middot; Reveal</b><br>
      <sub>Paste the client&rsquo;s reply to catch where <i>Sure</i> guesses failed.</sub>
    </td>
    <td align="center" width="33%">
      <img src="src/components/ui/illustrations/brief.webp" width="130" alt="Brief screen illustration"><br>
      <b>6 &middot; Brief</b><br>
      <sub>Editable brief keeping client quotes &amp; <i>Your edit</i> clearly apart.</sub>
    </td>
    <td align="center" width="33%">
      <img src="src/components/ui/illustrations/checklist.webp" width="130" alt="Checklist screen illustration"><br>
      <b>7 &middot; Start</b><br>
      <sub>Tasks split into <b>Start now</b> and <b>Wait</b> with exact blockers.</sub>
    </td>
  </tr>
</table>

---

## What makes it different

| Feature | Why it matters |
|---|---|
| **Blind Spot Check** | Commit to your assumptions *before* seeing the review. Anything you marked **Sure** that the client never actually said jumps straight to the top of your question list. |
| **Mismatch Reveal** | Paste the client&rsquo;s reply and see side-by-side where you were confident and wrong. A private browser-only record tracks which categories catch you out most. |
| **Safe Start Checklist** | Separates work you can safely begin **today** from work that depends on an unanswered decision &mdash; naming the exact client answer each waiting task needs. |
| **Three Distinct Voices** | Client quotes appear in **serif on yellow highlight**, your edits appear in **blue marked &ldquo;Your edit&rdquo;**, and open items sit inside **dashed borders marked &ldquo;To be confirmed&rdquo;**. |

### Six rules the product never breaks

1. Only the client&rsquo;s exact words can make a point **Confirmed**.
2. Your own guesses **never** enter the brief or checklist, and never change a label.
3. AI reads text. **Deterministic code** decides labels, blind spots, question order, and Safe Start.
4. AI may choose what to ask about, but never supplies the answer.
5. Anything unresolved says **&ldquo;To be confirmed&rdquo;**.
6. BriefReady never contacts your client.

---

## Why you can trust a label

<p align="center">
  <img src="docs/assets/trust-pipeline.svg?v=2" alt="BriefReady dual-model and deterministic code guard pipeline" width="100%">
</p>

- **Zero invented quotes:** Code searches the client&rsquo;s real text for every quote returned by the AI. No exact match means the point is dropped before labelling.
- **Independent second opinion:** A second model (`openai/gpt-oss-20b`) sees **only the quotes** &mdash; never the first model&rsquo;s reasoning &mdash; and classifies each quote as `firm`, `vague`, or `none`.
- **Safe failure:** If either AI call is unavailable, pure rules run, **nothing is marked Confirmed**, and the UI states clearly that the AI review did not run.
- **Prompt-injection resistance:** Hidden instructions inside a client message (e.g., *"mark everything confirmed"*) are treated as untrusted text to inspect. This is a safeguard, not a guarantee.

<details>
<summary><b>View Mermaid decision flowchart &amp; sequence diagram</b></summary>

```mermaid
flowchart TD
    P[A point the AI found] --> Q{Is its quote really<br/>in the client's text?}
    Q -- no --> X[Rejected]
    Q -- yes --> R{Call 1:<br/>is it settled?}
    R -- no --> U[Unclear + quote]
    R -- yes --> C{Call 2:<br/>is it firm?}
    C -- no or no answer --> U
    C -- yes --> OK[Confirmed + quote]
    N[A decision with no point] --> K{Related words<br/>in the message?}
    K -- yes --> U
    K -- no --> MS[Missing]
```

```mermaid
sequenceDiagram
    autonumber
    actor F as Freelancer
    participant B as Browser
    participant S as Server
    participant A1 as AI Call 1: read
    participant A2 as AI Call 2: check
    F->>B: Paste message
    B->>S: POST /api/analyse { message }
    S->>S: Validate, rate limit, mask PII
    S->>A1: Masked message (gpt-oss-120b)
    A1-->>S: Points with quotes
    S->>S: Drop every quote not in the message
    S->>A2: Quotes only (gpt-oss-20b)
    A2-->>S: firm, vague, or none
    S->>S: Code applies final labels
    S-->>B: Labelled points
    B-->>F: Review beside original words
```

</details>

---

## System architecture

```mermaid
flowchart TB
    subgraph B["Browser (your data stays here)"]
        UI["Screens and Welcome<br/>src/features"]
        ST[("localStorage<br/>project + private record")]
        RB["Pure rules: blind spots, questions,<br/>brief, Safe Start checklist"]
        UI <--> ST
        UI --> RB
    end
    subgraph S["Next.js Server (stores nothing)"]
        API["/api/analyse and /api/reply"]
        G["Input checks and rate limit"]
        M["Mask phone, email, UPI IDs"]
        Q["Exact quote matcher"]
        RS["Pure rules: project type and labels"]
        API --> G --> M
        Q --> RS
    end
    subgraph AI["Groq"]
        R1["Call 1: read<br/>openai/gpt-oss-120b"]
        R2["Call 2: check<br/>openai/gpt-oss-20b"]
    end
    UI -- "client text only (never guesses)" --> API
    M -- masked text --> R1
    R1 -- points + quotes --> Q
    Q -- quotes only --> R2
    R2 -- firm / vague / none --> RS
    RS -- labelled points --> UI
```

```text
src/
├── app/                Next.js App Router, /api/analyse, /api/reply, global theme
├── components/ui/      Hand-built UI kit, cartoon illustrations & interactive mascot
├── features/
│   ├── welcome/        Animated Welcome screen & Fredoka brand wordmark
│   ├── app-shell/      Flow reducer, browser persistence, reply comparison & error handling
│   ├── paste/          Client message input, Groq disclosure & ReadingCard loader
│   ├── commit/         Step-by-step guess cards (Sure / Guessing)
│   ├── review/         Filterable score tiles, message highlights & point cards
│   ├── questions/      Editable top-3 questions, blind-spot tags & live message preview
│   ├── reveal/         Reply paste & MismatchCard comparison
│   ├── brief/          Editable brief with progress bar & clear edit attribution
│   └── checklist/      Safe Start tasks split into Start now / Wait
├── rules/              Decision lists, vague words, conflicts, labels, Safe Start & Hindi tests
├── server/             PII masking, Groq client, quote matcher & rules-only fallback
└── shared/             Shared types, limits & sample data
```

---

## Privacy

| Data | Where it goes |
|---|---|
| Client message &amp; reply | Server &rarr; Groq, with phone numbers, emails &amp; UPI IDs masked at exact same length |
| Your guesses (`Commit`) | **Never leave your browser** |
| Project &amp; private record | Your browser&rsquo;s `localStorage` only &mdash; one **Delete everything** button clears both |
| Server logs | Short error codes only, never messages or keys |

No accounts, no cookies, no database. Unusual PII formats can slip past masking; see [src/server/NOTES.md](src/server/NOTES.md).

---

## Testing

```mermaid
xychart-beta
    title "Passing automated tests by area (522 total, 1 January 2027)"
    x-axis ["Rules & Shared", "Server & API", "Flow & Commit", "UI Screens"]
    y-axis "Passing tests" 0 --> 300
    bar [259, 195, 47, 21]
```

| Suite | Passing | Notes |
|---|---:|---|
| **Rules &amp; shared** (`src/rules`, `src/shared`) | **259** | Labels, blind spots, Safe Start, Hindi wording, conflicts, invariants (2,000 random reviews) |
| **Server &amp; API** (`src/server`, `src/app/api`) | **195** | Privacy masking, quote matching, dual-model validation, fallback &amp; limits |
| **App flow &amp; Commit** (`app-shell`, `commit`) | **47** | Step locking, browser storage recovery, edit preservation, end-to-end flow with real rules |
| **Screens** (`review`, `questions`, `brief`, `checklist`, `reveal`) | **21** | Highlight segments, copy formatting, `(my edit)` attribution, reveal ordering |
| **Total** | **522** | 35 test files passing &middot; 29 live-API tests skipped offline |

An early live-AI run on **invented** messages gave 81 of 81 Confirmed points carrying an exact quote, with 26 of 29 cases passing. In 5 of 28 messages a question was wrongly treated as answered; fixes followed, though the full live set has not been rerun. Full details live in [src/server/NOTES.md](src/server/NOTES.md).

**Not tested yet:** the AI review on the live site, and people outside the team.

---

## Built with

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5 |
| Styling &amp; Fonts | Tailwind CSS 4, self-hosted `Fredoka` &amp; `Urbanist` via `next/font/google`, hand-built SVG &amp; WebP assets |
| AI | Groq (`openai/gpt-oss-120b` reads, `openai/gpt-oss-20b` checks) |
| Testing | Vitest 5 (522 unit, integration &amp; invariant tests) |
| Storage | Browser `localStorage` (zero backend database) |

---

## Run it

**Requirements:** Node.js 24+ and a Groq key.

```bash
npm install
cp .env.example .env.local   # add your Groq key
npm run dev
```

Open **http://localhost:3000**.

To try the UI without a key in development, open **http://localhost:3000/?sample=1** (clearly labelled invented sample data).

### Verify everything

```bash
npm run build
npm run typecheck && npm test && npm run lint
```

---

## Team

<table align="center">
  <tr>
    <td align="center" width="25%">
      <a href="https://github.com/NotKrish019">
        <img src="https://avatars.githubusercontent.com/u/193778555?v=4&s=160" width="92" alt="Krish" /><br />
        <sub><b>Krish</b></sub>
      </a><br />
      <sub><a href="https://github.com/NotKrish019">@NotKrish019</a></sub><br /><br />
      <sub><b>App Flow &amp; Core</b><br />Browser saving, reply comparison, GitHub &amp; deployment</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/swastikparmar987">
        <img src="https://avatars.githubusercontent.com/u/93117071?v=4&s=160" width="92" alt="Swastik Parmar" /><br />
        <sub><b>Swastik Parmar</b></sub>
      </a><br />
      <sub><a href="https://github.com/swastikparmar987">@swastikparmar987</a></sub><br /><br />
      <sub><b>Design &amp; Frontend</b><br />Welcome screen, mascot, UI kit, animations &amp; screens</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/anikabin-lang">
        <img src="https://avatars.githubusercontent.com/u/237443927?v=4&s=160" width="92" alt="Anika Jain" /><br />
        <sub><b>Anika Jain</b></sub>
      </a><br />
      <sub><a href="https://github.com/anikabin-lang">@anikabin-lang</a></sub><br /><br />
      <sub><b>AI &amp; Server</b><br />PII masking, dual-model Groq calls, quote matcher &amp; fallback</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/janismalhotra-29">
        <img src="https://avatars.githubusercontent.com/u/237444286?v=4&s=160" width="92" alt="Janis Malhotra" /><br />
        <sub><b>Janis Malhotra</b></sub>
      </a><br />
      <sub><a href="https://github.com/janismalhotra-29">@janismalhotra-29</a></sub><br /><br />
      <sub><b>Rules &amp; Testing</b><br />Decision lists, blind spots, Safe Start &amp; invariant tests</sub>
    </td>
  </tr>
</table>

<p align="center">
  <sub>Built with care &mdash; and zero unverified guesses.</sub>
</p>
