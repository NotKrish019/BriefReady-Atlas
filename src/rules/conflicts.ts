import type { ReviewPoint } from "@/shared/types";
import { findPattern, findWords } from "./text";

/*
 * Two confirmed points can contradict each other, such as "one page site" and a list
 * of four pages. Code can only see clashes in numbers, dates, money and page names.
 * For any other clash, AI call 1 must send both points as not settled.
 */

type Confirmed = Extract<ReviewPoint, { status: "confirmed" }>;

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const NUMBER = `\\d+|single|${NUMBER_WORDS.slice(1).join("|")}`;
const PAGE_COUNT = new RegExp(`\\b(${NUMBER})[\\s-]+pages?\\b`, "gi");
const ROUND_COUNT = new RegExp(`\\b(${NUMBER})[\\s-]+(?:rounds?|revisions?|changes|edits)\\b`, "gi");
const MONEY = /(?:₹|\$|\brs\.?|\binr)?\s?(\d[\d,]*(?:\.\d+)?)(\s?(?:k|lakhs?|hazaar|hazar)\b)?(?!\s?%|\d)/gi;

const PAGE_NAMES = [
  "home", "about", "about us", "contact", "contact us", "menu", "gallery", "services", "products", "shop", "blog", "faq",
  "team", "testimonials", "portfolio", "pricing", "prices", "events", "careers", "booking", "order",
];
const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
/** "May" counts only beside a number, because "you may start" is not a month. */
const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may(?=\\s+\\d)|(?<=\\d(?:st|nd|rd|th)?\\s)may|june?|july?"
  + "|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const NO_DATE = ["no rush", "no hurry", "take your time", "no fixed date", "flexible", "whenever"];

const isCleared = <T>(a: Set<T>, b: Set<T>) => a.size === 0 || b.size === 0 || [...a].some((x) => b.has(x));

function toNumber(word: string): number {
  if (word.toLowerCase() === "single") return 1;
  const index = NUMBER_WORDS.indexOf(word.toLowerCase());
  return index >= 0 ? index : Number(word);
}

function counts(text: string, pattern: RegExp): Set<number> {
  return new Set(Array.from(text.matchAll(pattern), (match) => toNumber(match[1])));
}

/** "20k" and "Rs 20,000" are the same amount. Small numbers, such as "2 parts", are not money. */
function amounts(text: string): Set<number> {
  const values = Array.from(text.matchAll(MONEY), ([, digits, unit]) => {
    const size = !unit ? 1 : unit.trim().toLowerCase().startsWith("lakh") ? 100_000 : 1000;
    return Number(digits.replaceAll(",", "")) * size;
  });
  return new Set(values.filter((value) => value >= 500));
}

function datesClash(a: string, b: string): boolean {
  const days = (text: string) => new Set([
    ...Array.from(text.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}\\b`, "gi")), (m) => Number(m[1])),
    ...Array.from(text.matchAll(new RegExp(`\\b${MONTH}\\s+(\\d{1,2})\\b`, "gi")), (m) => Number(m[1])),
    ...Array.from(text.matchAll(/\bthe\s+(\d{1,2})(?:st|nd|rd|th)\b/gi), (m) => Number(m[1])),
    ...Array.from(text.matchAll(/\b(\d{1,2})[/.-]\d{1,2}\b/g), (m) => Number(m[1])),
  ]);
  const months = (text: string) => new Set(findPattern(text, new RegExp(`\\b${MONTH}\\b`, "gi"))
    .map((hit) => hit.text.slice(0, 3).toLowerCase()));
  const weekdays = (text: string) => new Set(findWords(text, WEEKDAYS).map((hit) => hit.text.toLowerCase()));
  const isFlexible = (text: string) => findWords(text, NO_DATE).length > 0;
  const hasDate = (text: string) => days(text).size + months(text).size + weekdays(text).size > 0;

  if ((isFlexible(a) && hasDate(b)) || (isFlexible(b) && hasDate(a))) return true;
  return !isCleared(days(a), days(b)) || !isCleared(months(a), months(b)) || !isCleared(weekdays(a), weekdays(b));
}

function pairs(points: Confirmed[]): [Confirmed, Confirmed][] {
  return points.flatMap((a, i) => points.slice(i + 1).map((b): [Confirmed, Confirmed] => [a, b]));
}

function pageNames(point: Confirmed): string[] {
  return findWords(point.quote.text, PAGE_NAMES).map((hit) => hit.text.toLowerCase());
}

/** "One page" against more page names than that, wherever the names were said. */
function pageListClashes(points: Confirmed[]): [Confirmed, Confirmed][] {
  const listing = points.filter((p) => pageNames(p).length >= 2 || (p.decisionId === "web-pages" && pageNames(p).length > 0));
  const named = new Set(listing.flatMap(pageNames));
  return points.filter((p) => p.decisionId === "web-pages").flatMap((counted) => {
    const stated = [...counts(counted.quote.text, PAGE_COUNT)];
    if (stated.length === 0 || named.size <= Math.max(...stated)) return [];
    return listing.filter((p) => p !== counted).map((p): [Confirmed, Confirmed] => [counted, p]);
  });
}

/** For each point in a conflict: the words it clashes with. */
export function findConflicts(points: ReviewPoint[]): Map<string, string> {
  const confirmed = points.filter((p): p is Confirmed => p.status === "confirmed");
  const about = (ending: string) => pairs(confirmed.filter((p) => p.decisionId?.endsWith(ending)));
  const clashes = [
    ...pageListClashes(confirmed),
    ...about("-pages").filter(([a, b]) => !isCleared(counts(a.quote.text, PAGE_COUNT), counts(b.quote.text, PAGE_COUNT))),
    ...about("-revisions").filter(([a, b]) => !isCleared(counts(a.quote.text, ROUND_COUNT), counts(b.quote.text, ROUND_COUNT))),
    ...about("-budget").filter(([a, b]) => !isCleared(amounts(a.quote.text), amounts(b.quote.text))),
    ...about("-deadline").filter(([a, b]) => datesClash(a.quote.text, b.quote.text)),
  ];

  const result = new Map<string, string>();
  for (const [a, b] of clashes) {
    if (!result.has(a.id)) result.set(a.id, b.quote.text);
    if (!result.has(b.id)) result.set(b.id, a.quote.text);
  }
  // A point with the very same quote as a conflicting one is in doubt too.
  for (const point of confirmed) {
    const twin = confirmed.find((p) => result.has(p.id) && p.quote.start === point.quote.start && p.quote.end === point.quote.end);
    if (twin && !result.has(point.id)) result.set(point.id, result.get(twin.id)!);
  }
  return result;
}
