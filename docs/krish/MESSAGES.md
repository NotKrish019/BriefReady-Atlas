# Messages to send the team in the morning

**To Swastik**
> Your four screens are connected. Please check: (1) `Checklist` only receives decision ids. Tell me if you want
> a `decisions` prop for the names. (2) After the client's reply, some `ReviewScreen` quotes have
> `source: "reply"`, but it only receives the first message. Tell me if you want a `reply` prop.
> (3) Set `editedByUser: true` when someone edits a brief field or task, so it survives the reply.
> (4) Once all screens are built, please delete `Placeholder.tsx`.
> (5) Show the quote beside "Your edit", so a reply that disagrees with the edit is visible.

**To Anika**
> The app calls `/api/analyse` with `{ message }` and `/api/reply` with `{ message, reply, decisionIds }`.
> `decisionIds` holds every decision from the analysis. Errors should be `{ error }`; the app shows that text to users.
> Please give reply point ids their own prefix (such as `r`), so they never clash with ids from the first message.

**To Janis**
> The app calls `sortAnswers`, `pickQuestions`, `buildBrief`, `buildChecklist` and `mergeReply` from `@/rules`.
> Until one works, its screen says "This part could not be worked out yet". Each new reply is merged onto the
> first review, not onto the last one. Please check three things so users' edits survive a reply: every id is unique
> within its list; a decision's brief field uses the decision id, open or settled (if several confirmed points share a
> decision, only the first takes it and the rest keep their point ids); checklist tasks always use the point id.
