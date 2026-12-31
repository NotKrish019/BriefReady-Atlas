import type { Decision, PointStatus, ReviewPoint } from "@/shared/types";

/**
 * Where one decision stands, looking at every point about it. If the client was
 * both clear and unclear, it stays Unclear: when in doubt, ask.
 */
export function decisionStatus(points: ReviewPoint[], decisionId: string): PointStatus {
  const statuses = points.filter((p) => p.decisionId === decisionId).map((p) => p.status);
  if (statuses.includes("unclear")) return "unclear";
  return statuses.includes("confirmed") ? "confirmed" : "missing";
}

/** Decisions the client has not settled yet, in list order. */
export function openDecisions(points: ReviewPoint[], decisions: Decision[]): Decision[] {
  return decisions.filter((d) => decisionStatus(points, d.id) !== "confirmed");
}
