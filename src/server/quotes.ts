import "server-only";
import { notBuilt } from "@/shared/not-built";
import type { Quote, Source } from "@/shared/types";

/**
 * Find an AI quote in the masked text, ignoring differences in spacing and
 * curly quotes, then return the original wording at that position.
 * null means the quote was not found and the point must be rejected.
 */
export function matchQuote(
  _quoteText: string, _maskedText: string, _originalText: string, _source: Source,
): Quote | null {
  return notBuilt("Anika", "matchQuote");
}
