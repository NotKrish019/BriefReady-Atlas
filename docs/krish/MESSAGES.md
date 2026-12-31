# Messages to send the team (31 December, after the first merge)

**To Janis**
> Please push straight to `main` today: commit, then `git pull --rebase`, run `npm run typecheck`, `npm test` and
> `npm run lint`, then `git push`. Never force-push. Anika's server and my screens are already there and wait on your
> rules and decision lists. Your two points: (1) decision names: I asked Swastik to add a `decisions` prop to
> `Checklist`, and I will pass it in. (2) edits after a reply: fixed on my side, an edit now follows its field by label
> when the id changes. Please keep brief labels unique. Also: `/api/reply` accepts at most 20 decisions, so keep each
> list within that. Anika found three Safe Start tasks marked "start now" too early; see `src/server/NOTES.md`.

**To Swastik**
> Please push your screens straight to `main`: commit, `git pull --rebase`, run the three checks, `git push`.
> (1) Please add `decisions: Decision[]` to `ChecklistProps`, so `waitingOn` can show names; tell me and I pass it.
> (2) After the reply, some `ReviewScreen` quotes have `source: "reply"`, but it only gets the first message. Tell me
> if you want a `reply` prop. (3) Set `editedByUser: true` when someone edits a brief field or task.
> (4) Show the quote beside "Your edit". (5) Once all screens are built, delete `Placeholder.tsx`.

**To Anika**
> Merged your work with mine and pushed, no force-push. Please `git pull --rebase`. I will add both keys on Vercel.
