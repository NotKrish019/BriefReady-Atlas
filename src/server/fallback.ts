import "server-only";
import { detectProjectType, labelPoints } from "@/rules";
import { DECISION_LISTS } from "@/rules/decision-lists";
import type { AnalyseResponse, Decision, ReplyResponse } from "@/shared/types";
import { pickGeneralDecisions } from "./ai/read";

/**
 * Review for when an AI call fails. Uses detectProjectType, then labelPoints with
 * no points or checks. Returns mode "rules-only", and never a Confirmed point.
 */
export function analyseWithoutAi(message: string): AnalyseResponse {
  const projectType = detectProjectType(message);
  const decisions = projectType === "other" ? pickGeneralDecisions() : DECISION_LISTS[projectType];
  return { mode: "rules-only", projectType, decisions, points: labelPoints(message, "request", [], [], decisions) };
}

/** Without the AI we cannot tell what a reply chose, so there are no answers. */
export function replyWithoutAi(reply: string, decisions: Decision[]): ReplyResponse {
  return { mode: "rules-only", answers: [], points: labelPoints(reply, "reply", [], [], decisions) };
}
