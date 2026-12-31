import type { CommitAnswer, Mismatch, ReplyAnswer } from "@/shared/types";

/** Mismatch Reveal. Pure, and runs in the browser so the answers never leave it. */
export function compareReply(answers: CommitAnswer[], reply: ReplyAnswer[]): Mismatch[] {
  return answers.map(({ decisionId, optionId, certainty }) => {
    const said = reply.filter((r) => r.decisionId === decisionId);
    if (said.length === 0) return { decisionId, certainty, outcome: "still-open", quote: null };

    // A reply that gives two different answers is for the freelancer to judge.
    const options = new Set(said.map((r) => r.optionId));
    const only = options.size === 1 ? said[0].optionId : null;
    const outcome = only === null ? "compare" : only === optionId ? "match" : "differs";
    return { decisionId, certainty, outcome, quote: said[0].quote };
  });
}
