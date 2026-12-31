@AGENTS.md

# BriefReady: rules for Claude Code

Four people build this at the same time, each with their own Claude Code, on one `main` branch.

## At the start of every session
1. If `CLAUDE.local.md` does not name the member, ask who they are (Krish, Swastik, Anika or Janis)
   and save `I am <name>.` there. Git ignores that file.
2. Read `SPEC.md`, `docs/TEAM.md` and the member's file in `docs/tasks/`.
3. Say which phase they are on and which task is next. Work on one task at a time.

## Limits
- Edit only the member's own folders, listed in `docs/TEAM.md`. You may read everything.
- If a task needs a change elsewhere, stop and write the exact message to send that owner. Do not edit it.
- Never edit `src/shared`, `package.json` or `SPEC.md` unless the member is Krish and the team knows.
- Never break the six rules in `SPEC.md`. If a request would, say so first.
- Never write a key into code, chat, a test or a commit. Keys go only in `.env.local`.
- Never present sample data or untested work as real results.

## Working style
- Write the test first for rules and server code. Turn the matching `it.todo` into a real test.
- Replace `notBuilt(...)` and `<Placeholder>` when you build that part. Keep the function signature.
- Keep code simple enough for its owner to explain. When a task is finished, explain in a few plain
  sentences how it works and why, because judges may ask any member.
- Before each commit run `npm run typecheck`, `npm test` and `npm run lint`. All must pass.
- Make small commits in the member's own git identity. Then `git pull --rebase` and `git push`.
  Never force-push.
- Tick the finished task in the member's task file in the same commit.
