import type {
  Decision, MatchedPoint, ProjectType, QuoteCheck, ReviewPoint, Source,
} from "@/shared/types";

/**
 * TESTS ONLY. The simplest version of the rules written in docs/tasks/JANIS.md 1.2
 * and 1.3, so the server can be tested before Janis's real rules are pushed.
 */
export function detectProjectType(text: string): ProjectType {
  if (/\b(web)?site\b/i.test(text)) return "website";
  if (/\bapp\b/i.test(text)) return "mobile-app";
  return /\blogo\b/i.test(text) ? "logo" : "other";
}

export function labelPoints(
  text: string, source: Source, points: MatchedPoint[], checks: QuoteCheck[], decisions: Decision[],
): ReviewPoint[] {
  const commitment = new Map(checks.map((check) => [check.pointId, check.commitment]));
  const labelled = points.map(({ id, kind, statement, quote, decisionId, settled }): ReviewPoint => {
    const label = decisions.find((item) => item.id === decisionId)?.label ?? statement;
    return settled && commitment.get(id) === "firm"
      ? { id, label, decisionId, status: "confirmed", kind, statement, quote }
      : { id, label, decisionId, status: "unclear", kind, reason: "Not settled yet", quote };
  });
  const open = decisions.filter((item) => !points.some((point) => point.decisionId === item.id));
  return labelled.concat(open.map(({ id, label, category, keywords }): ReviewPoint => {
    const base = { id: `d-${id}`, label, decisionId: id };
    const hit = keywords.length ? new RegExp(`\\b(${keywords.join("|")})\\b`, "i").exec(text) : null;
    if (!hit) return { ...base, status: "missing", category };
    const quote = { text: hit[0], source, start: hit.index, end: hit.index + hit[0].length };
    return { ...base, status: "unclear", kind: "constraint", reason: "Mentioned, not settled", quote };
  }));
}
