import { MAX_COMMIT_QUESTIONS } from "@/shared/limits";
import type { CommitAnswer, Decision } from "@/shared/types";

/** The decisions to ask about: highest impact first, and never more than the limit. */
export function pickCommitDecisions(decisions: Decision[]): Decision[] {
  return decisions.toSorted((a, b) => b.impact - a.impact).slice(0, MAX_COMMIT_QUESTIONS);
}

/** Replace the answer to one decision. Pass null when the freelancer skips it. */
export function setAnswer(answers: CommitAnswer[], decisionId: string, answer: CommitAnswer | null): CommitAnswer[] {
  const others = answers.filter((other) => other.decisionId !== decisionId);
  return answer ? [...others, answer] : others;
}
