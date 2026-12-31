import type { ReviewPoint } from "@/shared/types";
import { decisionStatus } from "./decision-status";
import { isKeywordHit } from "./labels";
import { uniqueId } from "./text";

function isSamePoint(a: ReviewPoint, b: ReviewPoint): boolean {
  if (a.status === "missing" || b.status === "missing") return false;
  return a.status === b.status && a.label === b.label && a.decisionId === b.decisionId && a.quote.source === b.quote.source
    && a.quote.start === b.quote.start && a.quote.text === b.quote.text;
}

/**
 * Combine the review with points from the client's reply. A reply may settle or
 * reopen a decision. A Missing point from the reply never replaces anything.
 */
export function mergeReply(current: ReviewPoint[], fromReply: ReviewPoint[]): ReviewPoint[] {
  const useful = fromReply.filter((point) => {
    if (point.status === "missing") return false; // The reply was silent about this.
    if (point.decisionId === null) return !current.some((old) => isSamePoint(old, point));
    // One matching word is too weak to undo something the client already settled.
    return !(isKeywordHit(point) && decisionStatus(current, point.decisionId) === "confirmed");
  });

  // The client's latest words on a decision replace their earlier ones, in the same place.
  const answered = new Set(useful.flatMap((p) => p.decisionId ?? []));
  const isReplaced = (p: ReviewPoint) => p.decisionId !== null && answered.has(p.decisionId);
  const usedIds = new Set(current.filter((p) => !isReplaced(p)).map((p) => p.id));
  const incoming = useful.map((p) => ({ ...p, id: uniqueId(p.id, usedIds) }));

  const placed = new Set<string>();
  const merged = current.flatMap((old) => {
    if (old.decisionId === null || !isReplaced(old)) return [old];
    if (placed.has(old.decisionId)) return [];
    placed.add(old.decisionId);
    return incoming.filter((p) => p.decisionId === old.decisionId);
  });
  return [...merged, ...incoming.filter((p) => p.decisionId === null || !placed.has(p.decisionId))];
}
