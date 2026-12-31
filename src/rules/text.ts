/** Text helpers shared by the rules. */

/** One word or phrase and its position in a text. */
export interface Hit {
  text: string;
  start: number;
  end: number;
}

/** Makes a phrase safe to search for, allowing any spacing or hyphens ("sign-up") and straight or curly apostrophes. */
function escape(word: string): string {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "[\\s-]+").replace(/'/g, "['’]");
}

/**
 * Every whole-word match, in reading order. "Whole word" means no letter or digit
 * touches it, so "app" is not found in "happy". \p{M} covers Hindi vowel signs. Longer phrases win over shorter ones.
 */
export function findWords(text: string, words: string[], options: { allowPlural?: boolean } = {}): Hit[] {
  if (words.length === 0) return [];
  const choices = [...words].sort((a, b) => b.length - a.length).map(escape).join("|");
  const plural = options.allowPlural ? "(?:e?s)?" : "";
  const pattern = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_])(?:${choices})${plural}(?![\\p{L}\\p{M}\\p{N}_])`, "giu");
  return findPattern(text, pattern);
}

/** Every match of a pattern. The pattern must have the "g" flag. */
export function findPattern(text: string, pattern: RegExp): Hit[] {
  return Array.from(text.matchAll(pattern), (match) => ({
    text: match[0], start: match.index, end: match.index + match[0].length,
  }));
}

/** Returns the wanted id, or adds -2, -3... if it is taken. Remembers what it returns. */
export function uniqueId(wanted: string, used: Set<string>): string {
  let id = wanted;
  for (let n = 2; used.has(id); n++) id = `${wanted}-${n}`;
  used.add(id);
  return id;
}
