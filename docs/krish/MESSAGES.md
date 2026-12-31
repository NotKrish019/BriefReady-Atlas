# Messages to send the team (31 December, after the first merge)

**To Janis**
> Your project folder has no link to GitHub yet. If `git remote -v` shows nothing, run
> `git remote add origin https://github.com/NotKrish019/BriefReady-Atlas.git`. Commit your work, then
> `git pull --rebase origin main`, the three checks, and `git push -u origin main`.
> Please push straight to `main` today and never force-push. Anika's server and my screens are already there and wait on your
> rules and decision lists. Your two points: (1) decision names: done, Swastik's `Checklist` now gets them. (2) edits after a reply: fixed on my side, an edit now follows its field by label
> when the id changes. Please keep brief labels unique. Also: `/api/reply` accepts at most 20 decisions, so keep each
> list within that. Anika found three Safe Start tasks marked "start now" too early; see `src/server/NOTES.md`.

**To Swastik**
> Your screens are pushed and connected, and I moved my shell and three screens onto your components. Please
> `git pull --rebase` before more work. Two things to look at: the Start step shows two full headers (brief, then
> checklist), so tell me if you want one combined frame; and `ReviewScreen` gets only the first message, so say if
> you want a `reply` prop. You can delete `Placeholder.tsx` once nothing imports it.

**To Anika**
> Merged your work with mine and pushed, no force-push. Please `git pull --rebase`. I will add both keys on Vercel.
