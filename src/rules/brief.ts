import type { BriefField, Decision, ReviewPoint } from "@/shared/types";
import { openDecisions } from "./decision-status";
import { KIND_LABELS } from "./kind-labels";

/**
 * Main rule: takes client points only. Never add the freelancer's answers here.
 * Confirmed points come first, then every open decision with null, which the
 * screen shows as "To be confirmed".
 */
export function buildBrief(points: ReviewPoint[], decisions: Decision[]): BriefField[] {
  const known = points.flatMap((p): BriefField[] => p.status !== "confirmed" ? [] : [
    // A point with no decision is labelled with its own statement, so do not print that twice.
    { id: p.id, label: p.label === p.statement ? KIND_LABELS[p.kind] : p.label, value: p.statement, quote: p.quote, editedByUser: false },
  ]);
  const open = openDecisions(points, decisions).map((d): BriefField => (
    { id: d.id, label: d.label, value: null, quote: null, editedByUser: false }
  ));
  return [...known, ...open];
}
