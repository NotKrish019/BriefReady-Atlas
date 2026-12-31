# Who works where

Edit only your own folders. If you need a change elsewhere, ask its owner.

| Member | Owns |
|---|---|
| **Krish** | `src/features/app-shell`, `paste`, `commit`, `reveal`; `compareReply`; `src/components/ui`; `src/app/globals.css`; `src/app/page.tsx` and `layout.tsx`; deployment and user testing |
| **Swastik** | `src/rules`, including `decision-lists` (except `compareReply`) |
| **Anika** | `src/server`, `src/app/api` |
| **Janis** | `src/features/review`, `questions`, `brief`, `checklist`; demo and slides |

**Shared files:** `src/shared`, `package.json`, `package-lock.json` and `SPEC.md`. Krish makes these changes,
after telling the team. Everyone builds against `src/shared/types.ts`, so a surprise change breaks other people's work.

## Nobody has to wait
Build against `src/shared/sample.ts`, which holds a finished review of an invented message.
Functions that say `notBuilt(...)` are waiting for the named owner.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and add your keys there. Never put keys in chat or git.
3. `npm run dev`

## Working on one main branch
1. Commit as yourself. Judges can check the history: `git config user.name` and `git config user.email`
2. Before each push: `npm run typecheck`, `npm test`, `npm run lint`
3. `git pull --rebase`, then `git push`
4. Make small commits and push often. Never force-push. If main breaks, fixing it comes first.

Each person also tests one feature that somebody else built.
