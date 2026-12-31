import type { ChecklistItem, Decision, ReviewPoint } from "@/shared/types";
import { SAFE_TASKS, WHOLE_JOB } from "./decision-lists/common";
import { openDecisions } from "./decision-status";
import { findWords } from "./text";

type ConfirmedPoint = Extract<ReviewPoint, { status: "confirmed" }>;

/** The client's own words are included, in case the AI's summary left something out. */
function wordsOf(point: ConfirmedPoint): string {
  return `${point.label}\n${point.statement}\n${point.quote.text}`;
}

function mustWaitFor(point: ConfirmedPoint, decision: Decision): boolean {
  if (decision.affects === "everything" || point.decisionId === decision.id) return true;
  return findWords(wordsOf(point), decision.affects, { allowPlural: true }).length > 0;
}

/** The open answers that change the work most: what to build, and who supplies it. */
function isBigQuestion(decision: Decision): boolean {
  return decision.impact === 3 && (decision.category === "scope" || decision.category === "content");
}

/** The finished thing itself, such as "5 page website", rather than one part of it. */
function isWholeJob(point: ConfirmedPoint): boolean {
  return point.kind === "deliverable"
    || findWords(`${point.statement}\n${point.quote.text}`, WHOLE_JOB, { allowPlural: true }).length > 0;
}

/**
 * True if we know what this task needs. Only decisions about scope and content tell us
 * that. A budget, a file type or a number of changes does not, and neither does a
 * decision that affects everything.
 */
function isRecognised(point: ConfirmedPoint, decisions: Decision[]): boolean {
  return findWords(wordsOf(point), SAFE_TASKS, { allowPlural: true }).length > 0
    || decisions.some((d) => (d.category === "scope" || d.category === "content")
      && d.affects !== "everything" && mustWaitFor(point, d));
}

/** Every open decision this task waits for. An empty list means it is safe to start. */
function waitsFor(point: ConfirmedPoint, open: Decision[], decisions: Decision[]): Decision[] {
  const known = open.filter((d) => mustWaitFor(point, d));
  if (isWholeJob(point)) return open.filter((d) => known.includes(d) || isBigQuestion(d));
  if (known.length > 0) return known;
  // In doubt: we do not know what this task needs, so it waits for the big questions.
  return isRecognised(point, decisions) ? [] : open.filter(isBigQuestion);
}

/**
 * Safe Start. Takes client points only, like buildBrief. A task may start now only
 * if we recognise it and no open decision affects it. If in doubt, it waits.
 */
export function buildChecklist(points: ReviewPoint[], decisions: Decision[]): ChecklistItem[] {
  const open = openDecisions(points, decisions);
  return points.flatMap((p): ChecklistItem[] => {
    if (p.status !== "confirmed" || (p.kind !== "deliverable" && p.kind !== "feature")) return [];
    const waitingOn = waitsFor(p, open, decisions).map((d) => d.id);
    return [{
      id: p.id, task: p.statement, quote: p.quote, editedByUser: false,
      status: waitingOn.length > 0 ? "wait" : "start-now", waitingOn,
    }];
  });
}
