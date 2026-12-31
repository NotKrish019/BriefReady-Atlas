import { notBuilt } from "@/shared/not-built";
import type {
  BriefField, ChecklistItem, ClientQuestion, CommitAnswer, Decision,
  MatchedPoint, Mismatch, QuoteCheck, ReplyAnswer, ReviewPoint, SortedAnswer,
} from "@/shared/types";

/*
 * Pure functions: no AI, network, storage or clock, so the same input always
 * gives the same result. Move each into its own file as you build it, and keep
 * exporting it from here.
 */

/** Confirmed needs call 1 "settled" and call 2 "firm". Any disagreement is Unclear. */
export function labelPoints(
  _message: string, _points: MatchedPoint[], _checks: QuoteCheck[], _decisions: Decision[],
): ReviewPoint[] {
  return notBuilt("Swastik", "labelPoints");
}

/** Blind Spot Check, Table 4. */
export function sortAnswers(_points: ReviewPoint[], _answers: CommitAnswer[]): SortedAnswer[] {
  return notBuilt("Swastik", "sortAnswers");
}

/** Up to MAX_QUESTIONS, blind spots first, then by impact. */
export function pickQuestions(
  _points: ReviewPoint[], _decisions: Decision[], _sorted: SortedAnswer[],
): ClientQuestion[] {
  return notBuilt("Swastik", "pickQuestions");
}

/** Main rule: takes client points only. Never add the freelancer's answers here. */
export function buildBrief(_points: ReviewPoint[], _decisions: Decision[]): BriefField[] {
  return notBuilt("Swastik", "buildBrief");
}

/** Safe Start. Takes client points only, like buildBrief. */
export function buildChecklist(_points: ReviewPoint[], _decisions: Decision[]): ChecklistItem[] {
  return notBuilt("Swastik", "buildChecklist");
}

/** Mismatch Reveal. Lives with the rules because it is pure; Krish owns it. */
export function compareReply(_answers: CommitAnswer[], _reply: ReplyAnswer[]): Mismatch[] {
  return notBuilt("Krish", "compareReply");
}
