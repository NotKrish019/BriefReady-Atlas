import type { CommitAnswer, ReviewPoint, SortedAnswer } from "@/shared/types";
import { decisionStatus } from "./decision-status";

/** Blind Spot Check, Table 4. An Unclear point counts as "the client said it". */
export function sortAnswers(points: ReviewPoint[], answers: CommitAnswer[]): SortedAnswer[] {
  return answers.map(({ decisionId, certainty }) => {
    const clientSaidIt = decisionStatus(points, decisionId) !== "missing";
    if (certainty === "sure") return { decisionId, result: clientSaidIt ? "compare" : "blind-spot" };
    return { decisionId, result: clientSaidIt ? "reread" : "open-decision" };
  });
}
