# Start here

Welcome to BriefReady. Setup takes six short steps, then you begin your first task.

**You need:** [Node.js 24](https://nodejs.org), [Git](https://git-scm.com), Claude Code, and a GitHub account.

## 1. Extract the zip
Put the `briefready` folder somewhere with a short path, such as `C:\briefready`. Avoid OneDrive folders.

## 2. Open that folder in Claude Code
Open `briefready` itself, not the folder around it. Run the commands below in a terminal in that folder.

## 3. Tell git who you are
Judges can check who wrote what, so use your own name and your GitHub email.

```
git config user.name "Your Name"
git config user.email "your-github-email@example.com"
```

## 4. Install and check
```
npm install
npm run build
npm run typecheck
npm test
npm run dev
```
Run `npm run build` once on a fresh copy. Until then `npm run typecheck` fails, because the pictures are not
recognised.

Open http://localhost:3000. You should see seven boxes, each naming its owner. That is correct for now.

## 5. Connect to GitHub
Wait until Krish has sent you the repo link and confirmed the first push. Use the link in place of `REPO-LINK`.

```
git remote add origin REPO-LINK
git pull --rebase origin main
git push -u origin main
```
You can start on your first task before this step.

## 6. Start your first task
Paste this into Claude Code with your own name:

> I am Swastik. Read CLAUDE.md, SPEC.md, docs/TEAM.md and my task file. Tell me in simple words what I am building, then start Phase 1, task 1.

| You are | Your task file |
|---|---|
| Krish | [docs/tasks/KRISH.md](docs/tasks/KRISH.md) |
| Swastik | [docs/tasks/SWASTIK.md](docs/tasks/SWASTIK.md) |
| Anika | [docs/tasks/ANIKA.md](docs/tasks/ANIKA.md) |
| Janis | [docs/tasks/JANIS.md](docs/tasks/JANIS.md) |

## Team checkpoints
| When | What must be true |
|---|---|
| **31 Dec, 6 pm** | Everyone's Phase 1 is pushed |
| **31 Dec, 9 pm** | The core works from Paste to copied questions on the live site |
| **1 Jan, 12 noon** | Everyone's Phase 2 is pushed, and all three improvements work |
| **1 Jan, 6 pm** | No new features after this. Fixes only |
| **1 Jan, 10 pm** | Demo, slides and documents are ready |
| **1 Jan, midnight** | Everything is finished. Submit on the morning of 2 January |

If you will miss a checkpoint, tell the team early so the work can be shared.

## API keys
Only Anika needs a Groq key on their computer, and Krish adds one to Vercel. Everyone else uses the sample data.
Never put a key in WhatsApp, Claude Code or git.

## If something goes wrong
- **`npm install` fails:** check that `node -v` shows 24, and move the folder to a shorter path.
- **Git reports a conflict:** ask Claude Code to explain it before changing anything. If it is in someone else's file, call them.
- **You see "not built yet (owner: ...)":** that part is waiting for the person named.
