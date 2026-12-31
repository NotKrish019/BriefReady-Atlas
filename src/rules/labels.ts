import type {
  Category, Decision, MatchedPoint, PointKind, QuoteCheck, ReviewPoint, Source,
} from "@/shared/types";
import { findConflicts } from "./conflicts";
import { KIND_LABELS } from "./kind-labels";
import { findMentions } from "./mentions";
import { findWords, uniqueId } from "./text";
import { findVagueWords } from "./vague-words";

const CATEGORY_KINDS: Record<Category, PointKind> = {
  scope: "feature", content: "responsibility", updates: "responsibility",
  deadline: "date", payment: "constraint", handover: "responsibility",
};

const KEYWORD_ID = "keyword-";

/** True for a point tied to its decision only by a word, not because an AI said so. */
export function isKeywordHit(point: ReviewPoint): boolean {
  return point.status === "unclear" && point.id.startsWith(KEYWORD_ID);
}

/** Rule 1: a quote must be the client's exact words from this very text. */
function isExactQuote(point: MatchedPoint, text: string, source: Source): boolean {
  const { quote } = point;
  return quote.source === source && quote.text.trim() !== "" && text.slice(quote.start, quote.end) === quote.text;
}

function whyUnclear(settled: boolean, checks: QuoteCheck[]): string {
  if (checks.length !== 1) return "This could not be double-checked, so it is not confirmed.";
  if (settled !== (checks[0].commitment === "firm")) return "The two AI checks disagree about whether this is settled.";
  return "The client mentions this but has not settled it.";
}

/**
 * Confirmed needs call 1 "settled" and call 2 "firm". Any disagreement, or a
 * missing check, is Unclear. With no points and no checks this is the
 * rules-only review: vague words and keyword hits are Unclear, the rest Missing.
 */
export function labelPoints(
  text: string, source: Source, points: MatchedPoint[], checks: QuoteCheck[], decisions: Decision[],
): ReviewPoint[] {
  let result: ReviewPoint[] = [];
  // Decision ids are reserved because the brief uses them as field ids.
  const usedIds = new Set(decisions.map((d) => d.id));
  const isRepeated = (id: string) => points.filter((p) => p.id === id).length > 1;

  // 1. Points the AI found.
  for (const point of points) {
    if (!isExactQuote(point, text, source)) continue;
    const decision = decisions.find((d) => d.id === point.decisionId);
    // If two points share an id, we cannot tell which one a check is about.
    const ownChecks = isRepeated(point.id) ? [] : checks.filter((c) => c.pointId === point.id);
    const base = {
      id: uniqueId(point.id, usedIds),
      label: decision?.label ?? (point.statement.trim() || KIND_LABELS[point.kind]),
      decisionId: decision?.id ?? null,
      kind: point.kind,
      quote: point.quote,
    };
    const agreed = point.settled && ownChecks.length === 1 && ownChecks[0].commitment === "firm";
    result.push(agreed
      ? { ...base, status: "confirmed", statement: point.statement }
      : { ...base, status: "unclear", reason: whyUnclear(point.settled, ownChecks) });
  }

  // Two confirmed points that contradict each other are both in doubt.
  const conflicts = findConflicts(result);
  result = result.map((point) => {
    const other = conflicts.get(point.id);
    if (point.status !== "confirmed" || other === undefined) return point;
    const { id, label, decisionId, kind, quote } = point;
    const reason = `The client says two things that do not fit together: “${quote.text}” and “${other}”.`;
    return { id, label, decisionId, kind, quote, status: "unclear", reason };
  });

  // 2. Decisions the AI said nothing about: look for related words before using Missing.
  const covered = new Set(result.map((p) => p.decisionId));
  for (const decision of decisions) {
    if (covered.has(decision.id)) continue;
    const { label, category } = decision;
    const hits = findMentions(text, decision);
    // The AI may have sent the same word as a point with no decision. Link that one, do not add another.
    const linked = result.filter((p) => p.status === "unclear" && p.decisionId === null
      && hits.some((hit) => p.quote.start <= hit.start && p.quote.end >= hit.end));
    const hit = hits[0];
    if (linked.length > 0) {
      result = result.map((p) => linked.includes(p)
        ? { ...p, id: uniqueId(KEYWORD_ID + p.id, usedIds), label, decisionId: decision.id } : p);
    } else if (hit) {
      result.push({
        id: uniqueId(KEYWORD_ID + decision.id, usedIds), label, decisionId: decision.id,
        status: "unclear", kind: CATEGORY_KINDS[category],
        reason: `The client says “${hit.text}”, but it is not clear what they decided.`,
        quote: { ...hit, source },
      });
    } else {
      result.push({ id: uniqueId(`missing-${decision.id}`, usedIds), label, decisionId: decision.id, status: "missing", category });
    }
  }

  // 3. Vague words that no decision above looks after. Each word is shown once.
  const seen = new Set<string>();
  for (const quote of findVagueWords(text, source)) {
    const word = quote.text.toLowerCase();
    if (seen.has(word) || decisions.some((d) => d.keywords.includes(word))) continue;
    seen.add(word);
    const alreadyUnclear = result.some((p) => p.status === "unclear" && findWords(p.quote.text, [word]).length > 0);
    if (alreadyUnclear) continue;
    result.push({
      id: uniqueId(`vague-${quote.start}`, usedIds), label: "Vague wording", decisionId: null,
      status: "unclear", kind: "constraint",
      reason: `“${quote.text}” means different things to different people.`,
      quote,
    });
  }
  return result;
}
