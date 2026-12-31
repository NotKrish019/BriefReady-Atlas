# Deploying BriefReady (task 1.6)

Do this after the team's work is merged and `npm run typecheck`, `npm test`, `npm run lint` and `npm run build` pass.

1. Create an empty GitHub repository (no README). Then, in the project folder:
   `git remote add origin <repo link>` and `git push -u origin main`.
2. On vercel.com choose **Add New > Project**, import the repository and keep the Next.js defaults.
3. Under **Environment Variables** add `GROQ_API_KEY` and `GROQ_CHECK_API_KEY`.
   (The second is used for the check call; without it both calls use the first key.) The two model names are
   optional (see `.env.example`).
   Better to use a key that has not been pasted into any chat.
4. Deploy, then check on a phone:
   - Paste, then Commit, then Review, then copy the questions.
   - In the browser's Network tab, the `/api/reply` request holds only `message`, `reply` and `decisionIds`.
   - With the key removed, the review still appears and says the AI did not run.
5. In Vercel's Firewall tab, look at rate limiting for `/api/*`. An in-memory limit alone is only partial.

`?sample=1` works only with `npm run dev`. The live site ignores it.
