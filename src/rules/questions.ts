import { MAX_QUESTIONS } from "@/shared/limits";
import type { ClientQuestion, Decision, ReviewPoint, SortedAnswer } from "@/shared/types";
import { openDecisions } from "./decision-status";

/** Up to MAX_QUESTIONS, blind spots first, then by impact. Ties keep the list order. */
export function pickQuestions(
  points: ReviewPoint[], decisions: Decision[], sorted: SortedAnswer[],
): ClientQuestion[] {
  const blindSpots = new Set(sorted.filter((s) => s.result === "blind-spot").map((s) => s.decisionId));
  return openDecisions(points, decisions)
    .map((d) => ({ decision: d, isBlindSpot: blindSpots.has(d.id) }))
    .sort((a, b) => Number(b.isBlindSpot) - Number(a.isBlindSpot) || b.decision.impact - a.decision.impact)
    .slice(0, MAX_QUESTIONS)
    .map(({ decision, isBlindSpot }) => ({ decisionId: decision.id, text: decision.clientQuestion, isBlindSpot }));
}
