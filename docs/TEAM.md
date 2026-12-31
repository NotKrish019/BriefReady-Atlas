# Who works where

Your phases, tasks and prompts are in your own file: [Krish](tasks/KRISH.md), [Swastik](tasks/SWASTIK.md),
[Anika](tasks/ANIKA.md), [Janis](tasks/JANIS.md). First-time setup is in [START-HERE.md](../START-HERE.md).

Edit only your own folders. If you need a change elsewhere, ask its owner.

| Member | Owns |
|---|---|
| **Krish** | `src/features/app-shell` (app flow, saving, reply comparison), `paste`, `commit`, `reveal`; `src/app/page.tsx` and `layout.tsx`; GitHub, deployment and user testing |
| **Swastik** | `src/features/review`, `questions`, `brief`, `checklist`; `src/components/ui`; `src/app/globals.css`; `docs/submission`; demo video, slides and documents |
| **Anika** | `src/server`, `src/app/api` |
| **Janis** | `src/rules`, including `decision-lists` |

**Shared files:** `src/shared`, `package.json`, `package-lock.json` and `SPEC.md`. Krish makes these changes,
after telling the team. Everyone builds against `src/shared/types.ts`, so a surprise change breaks other people's work.

## Nobody has to wait
Build against `src/shared/sample.ts`, which holds a finished review of an invented message.
Functions that say `notBuilt(...)` are waiting for the named owner.

## Working on one main branch
1. Commit as yourself. Judges can check the history: `git config user.name` and `git config user.email`
2. Before each push: `npm run typecheck`, `npm test`, `npm run lint`
3. `git pull --rebase`, then `git push`
4. Make small commits and push often. Never force-push. If main breaks, fixing it comes first.

## Testing each other's work
| Tester | Tests |
|---|---|
| Krish | Anika's AI review and fallback |
| Swastik | Krish's Paste, Commit, Reveal and app flow |
| Anika | Janis's labels, blind spots and Safe Start |
| Janis | Swastik's review, questions, brief and checklist |
