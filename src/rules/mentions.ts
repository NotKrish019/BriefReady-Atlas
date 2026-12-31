import type { Decision } from "@/shared/types";
import { SUPPLIED_THINGS, SUPPLY_WORDS } from "./decision-lists/common";
import { findMeaningfulWords } from "./small-talk";
import { findPattern, findWords, type Hit } from "./text";

/** 15/01/2027, "by 15/01" or "the 20th". A bare 24/7 is not a date. */
const DATES = /\b\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}\b|\b(?:by|before|on)\s+\d{1,2}[/.-]\d{1,2}\b(?![/.-]\d)|\bthe\s+\d{1,2}(?:st|nd|rd|th)\b/gi;

/** ₹15,000, Rs.20000 or 20k rupees. */
const MONEY = /(?:₹|\$|\brs\.?|\binr)\s?\d[\d,]*k?\b|\b\d[\d,]*k?\s?(?:rupees|lakhs?|hazaar|hazar|हज़ार|हजार|लाख)(?![\p{L}\p{M}])/giu;

/** A web address such as mybakery.com, but not the end of an email address. */
const WEB_ADDRESS = /(?<![@\w.-])[a-z0-9][a-z0-9-]*\.(?:com|in|org|net|co\.in|shop|store)\b/gi;

/**
 * "You take the photos": someone supplying something, both in one sentence.
 * "I want photos" does not count, because it does not say who supplies them.
 */
function findSupply(text: string, things: string[]): Hit[] {
  return findPattern(text, /[^.!?।\n]+/g).flatMap((sentence) => {
    const verbs = findWords(sentence.text, SUPPLY_WORDS);
    const objects = findWords(sentence.text, things);
    if (verbs.length === 0 || objects.length === 0) return [];
    const [verb, object] = [verbs[0], objects[0]];
    const start = Math.min(verb.start, object.start);
    const end = Math.max(verb.end, object.end);
    return [{ text: sentence.text.slice(start, end), start: sentence.start + start, end: sentence.start + end }];
  });
}

/** Every sign that the client spoke about this decision, in reading order. */
export function findMentions(text: string, decision: Decision): Hit[] {
  const hits = findMeaningfulWords(text, decision.keywords);
  const things = SUPPLIED_THINGS[decision.id];
  if (things) hits.push(...findSupply(text, things));
  if (decision.category === "deadline") hits.push(...findPattern(text, DATES));
  if (decision.keywords.includes("budget")) hits.push(...findPattern(text, MONEY));
  if (decision.keywords.includes("domain")) hits.push(...findPattern(text, WEB_ADDRESS));
  return hits.sort((a, b) => a.start - b.start || b.end - a.end);
}
