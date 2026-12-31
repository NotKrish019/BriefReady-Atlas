import "server-only";
import { labelPoints } from "@/rules";
import type { Decision, ExtractedPoint, MatchedPoint, ReviewPoint, Source } from "@/shared/types";
import { checkQuotes } from "./ai/check";
import { matchQuote } from "./quotes";

/**
 * The steps after AI call 1, the same for the first message and the reply:
 * prove each quote is real, get the second opinion, then let our rules decide.
 */
export async function reviewPoints(
  points: ExtractedPoint[], maskedText: string, originalText: string, source: Source, decisions: Decision[],
): Promise<ReviewPoint[]> {
  const matched = points.flatMap(({ quoteText, ...point }): MatchedPoint[] => {
    const quote = matchQuote(quoteText, maskedText, originalText, source);
    return quote ? [{ ...point, quote }] : [];
  });
  const checks = await checkQuotes(matched, maskedText);
  return labelPoints(originalText, source, matched, checks, decisions);
}
