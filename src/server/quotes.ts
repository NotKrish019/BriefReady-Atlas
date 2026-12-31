import "server-only";
import type { Quote, Source } from "@/shared/types";

interface Simplified {
  text: string;
  /** Where each simplified character starts and ends in the full text. */
  starts: number[];
  ends: number[];
}

/**
 * Level out differences that do not change the words: spacing, curly quotes and
 * dashes. A run of stars becomes one, because the AI may miscount hidden characters.
 */
function simplify(full: string): Simplified {
  const result: Simplified = { text: "", starts: [], ends: [] };
  for (const { 0: piece, index } of full.matchAll(/\s+|\*+|[^]/g)) {
    result.text += piece[0]
      .replace(/\s/, " ")
      .replace(/[‘’]/, "'")
      .replace(/[“”]/, '"')
      .replace(/[\u2010-\u2015]/, "-");
    result.starts.push(index);
    result.ends.push(index + piece.length);
  }
  return result;
}

/** True if this position is inside a word or number, as in hap|py, can|'t, 50|,000 or 10-|12. */
function isInsideWord(text: string, position: number): boolean {
  const before = text.slice(Math.max(0, position - 2), position);
  const after = text.slice(position, position + 2);
  return (/[\p{L}\p{N}\p{M}]$/u.test(before) && /^[\p{L}\p{N}\p{M}]/u.test(after))
    || (/n$/i.test(before) && /^'t/i.test(after))
    || (/\d$/.test(before) && /^[.,:/-]\d/.test(after))
    || (/\d[.,:/-]$/.test(before) && /^\d/.test(after));
}

/**
 * Find an AI quote in the masked text, ignoring differences in spacing, dashes and
 * curly quotes, then return the original wording at that position.
 * null means the quote was not found and the point must be rejected.
 */
export function matchQuote(
  quoteText: string, maskedText: string, originalText: string, source: Source,
): Quote | null {
  const quote = simplify(quoteText).text.trim();
  if (!/[\p{L}\p{N}]/u.test(quote) || maskedText.length !== originalText.length) return null;

  const client = simplify(maskedText);
  for (let at = client.text.indexOf(quote); at !== -1; at = client.text.indexOf(quote, at + 1)) {
    if (isInsideWord(client.text, at) || isInsideWord(client.text, at + quote.length)) continue;
    const start = client.starts[at];
    const end = client.ends[at + quote.length - 1];
    return { text: originalText.slice(start, end), source, start, end };
  }
  return null;
}
