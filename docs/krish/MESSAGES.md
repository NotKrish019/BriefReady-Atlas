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

## After the first real AI run (31 December)

**To Anika:** In a real run the message said "I want a modern website with cards for each item with weight and price."
The read model returned the quote "I want a website with cards for each item with weight and price." (it dropped
"modern"), so the quote check removed it and the main request was missing from the review, brief and checklist. The
rejection is correct, but the point should not be lost. Could you make the prompt stricter about copying, or let the
server recover or retry a quote that does not match?

**To Janis:** "I will send the photos myself" marks "Who updates the website" as Unclear, because "myself" is a keyword
in `decision-lists/website.ts` (line 98). Could bare words like "myself" need an update word nearby?

**To Swastik:** The Start screen says "Nothing is confirmed yet" even when the brief has confirmed fields that are not
tasks, such as a date or a budget. Could it say "No confirmed task yet, so there is nothing safe to start."?

**To Anika and Janis:** On the real AI, "the user's experience should be easy and understandable" came out Confirmed,
although "easy" and "understandable" have no fixed meaning. Should these be flagged as vague?
