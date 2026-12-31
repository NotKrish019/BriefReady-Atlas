import { notBuilt } from "@/shared/not-built";
import type {
  BriefField, ChecklistItem, ClientQuestion, CommitAnswer, Decision, MatchedPoint,
  ProjectType, Quote, QuoteCheck, ReviewPoint, SortedAnswer, Source,
} from "@/shared/types";

/*
 * Pure functions: no AI, network, storage or clock, so the same input always
 * gives the same result. Move each into its own file as you build it, and keep
 * exporting it from here.
 */

/** Used when the AI is unavailable. Returns "other" when unsure. */
export function detectProjectType(_text: string): ProjectType {
  return notBuilt("Swastik", "detectProjectType");
}

/** Exact positions of words with no fixed meaning, such as "modern" or "ASAP". */
export function findVagueWords(_text: string, _source: Source): Quote[] {
  return notBuilt("Swastik", "findVagueWords");
}

/**
 * Confirmed needs call 1 "settled" and call 2 "firm". Any disagreement, or a
 * missing check, is Unclear. With no points and no checks this is the
 * rules-only review: vague words and keyword hits are Unclear, the rest Missing.
 */
export function labelPoints(
  _text: string, _source: Source, _points: MatchedPoint[], _checks: QuoteCheck[], _decisions: Decision[],
): ReviewPoint[] {
  return notBuilt("Swastik", "labelPoints");
}

/**
 * Combine the review with points from the client's reply. A reply may settle or
 * reopen a decision. A Missing point from the reply never replaces anything.
 */
export function mergeReply(_current: ReviewPoint[], _fromReply: ReviewPoint[]): ReviewPoint[] {
  return notBuilt("Swastik", "mergeReply");
}

/** Blind Spot Check, Table 4. An Unclear point counts as "the client said it". */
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
