import "server-only";

const EMAIL = /[^\s@<>()[\],;:"]{1,64}@(?:[\p{L}\p{N}-]+\.)+\p{L}{2,}/gu;

/** name@bank, with no dot after the @. Skips prices such as 10@Rs500 and 10@INR 500. */
const UPI_ID = /[^\s@<>()[\],;:"]{1,64}@(?!(?:inr|rupees)\b)\p{L}{3,}(?![\p{L}\p{N}])/giu;

/** What people put between the digits of a phone number: up to three spaces, dashes, dots or brackets. */
const GAP = "[ \\t\\u00a0\\u2010-\\u2015().-]{0,3}";
const digits = (count: number) => `(?:${GAP}\\d){${count}}(?!\\d)`;

const PHONES: { pattern: RegExp; accept?: (found: string) => boolean }[] = [
  // +91 or +1, then exactly ten digits
  { pattern: new RegExp(`\\+(?:91|1)(?:${GAP}\\(0\\))?${digits(10)}`, "g") },
  // Any other country code
  { pattern: new RegExp(`\\+\\d(?:${GAP}\\d){7,14}(?!\\d)`, "g") },
  // Indian mobile: starts with 6 to 9, with or without 0, 91 or 0091 in front
  { pattern: new RegExp(`(?<!\\d)(?:(?:00)?91${GAP}|0${GAP})?(?<body>[6-9]${digits(9)})`, "g"), accept: looksLikeMobile },
  // Indian landline: area code starting with 0, eleven digits in all
  { pattern: new RegExp(`(?<!\\d)0${digits(10)}`, "g"), accept: (found) => /^0\d{2}/.test(found) },
  // 1800 123 4567, (415) 555-2671 and 415-555-2671
  { pattern: /(?<!\d)1800[ -]?\d{3}[ -]?\d{3,4}(?!\d)/g },
  { pattern: /(?<!\d)(?:\(\d{3}\) ?|\d{3}[-.])\d{3}[-.]\d{4}(?!\d)/g },
];

/** Tells a mobile number from dates (8-1-2026 10.30) and round prices or sizes (60000-70000). */
function looksLikeMobile(body: string): boolean {
  const groups = body.match(/\d+/g) ?? [];
  if (groups.length === 10) return true;
  const hasLoneDigit = groups.some((group) => group.length === 1);
  const allRound = groups.length > 1 && groups.every((group) => group.endsWith("00"));
  return !hasLoneDigit && !allRound;
}

function isPrice(text: string, start: number, end: number): boolean {
  return /(?:\brs\.?|\binr|[₹$€£])\s*$/i.test(text.slice(Math.max(0, start - 8), start))
    || /^\s*(?:\/-|rupees\b)/i.test(text.slice(end, end + 12));
}

/** Punctuation stays, so the AI can still see that a contact detail was there. */
const hide = (found: string) => found.replace(/[^\s@.+()-]/g, "*");

/**
 * Hide phone numbers, emails and UPI IDs before any AI call. The result must be the
 * same length as the input, so quote positions still fit the original text.
 */
export function maskPrivateDetails(text: string): string {
  let masked = text.replace(EMAIL, hide).replace(UPI_ID, hide);
  for (const { pattern, accept } of PHONES) {
    // Hiding never changes the length, so each position stays right as we go.
    for (const match of masked.matchAll(pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      if (isPrice(masked, start, end)) continue;
      if (accept && !accept(match.groups?.body ?? match[0])) continue;
      masked = masked.slice(0, start) + hide(match[0]) + masked.slice(end);
    }
  }
  return masked;
}
