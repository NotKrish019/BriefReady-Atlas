import type { ProjectType } from "@/shared/types";
import { findWords } from "./text";

const TYPE_WORDS: [ProjectType, string[]][] = [
  // "web app" is listed here so it is read as one phrase, not as a mobile "app".
  ["website", [
    "website", "websites", "web site", "site", "webpage", "web page", "landing page", "homepage", "web app",
    "web application", "online store", "online shop", "ecommerce", "e-commerce", "wordpress", "shopify",
    "वेबसाइट", "वेब साइट", "साइट",
  ]],
  ["mobile-app", ["app", "apps", "mobile app", "android", "ios", "iphone", "play store", "app store", "ऐप", "एप", "ऐप्प"]],
  ["logo", ["logo", "logos", "brand mark", "wordmark", "monogram", "brand identity", "लोगो"]],
];

const ALL_WORDS = TYPE_WORDS.flatMap(([, words]) => words);

const ASKING_WORDS = [
  "need", "needs", "want", "wants", "require", "looking for", "would like", "i'd like", "we'd like", "help with",
  "build", "make", "create", "design", "develop", "redesign",
];

/** How many characters after "I want..." may come before the thing being asked for. */
const REACH = 60;

function typeOf(word: string): ProjectType {
  const found = TYPE_WORDS.find(([, words]) => findWords(word, words).some((hit) => hit.text.length === word.length));
  return found ? found[0] : "other";
}

/**
 * Used when the AI is unavailable. Returns "other" when unsure.
 * First looks for what is asked for ("I want a website with our logo" is a website).
 * If that is not clear, it answers only when a single type is mentioned.
 */
export function detectProjectType(message: string): ProjectType {
  // In Hinglish, "hum logo ko" means "for us people", not a logo.
  const text = message.replace(/\b(?:hum|ham|aap|tum|un|in|sab)\s+logon?\s+(?=(?:ko|ka|ke|ki|ne|se)\b)/gi, " ");
  const asked = new Set<ProjectType>();
  for (const verb of findWords(text, ASKING_WORDS)) {
    if (/(?:n't|n’t|\bnot|\bnever)\s*$/i.test(text.slice(0, verb.start))) continue;
    // Stop at the end of the sentence or clause.
    const after = text.slice(verb.end, verb.end + REACH).split(/[.,;!?\n]/)[0];
    const thing = findWords(after, ALL_WORDS)[0];
    if (thing) asked.add(typeOf(thing.text));
  }
  if (asked.size === 1) return [...asked][0];
  if (asked.size > 1) return "other";

  const mentioned = new Set(findWords(text, ALL_WORDS).map((hit) => typeOf(hit.text)));
  return mentioned.size === 1 ? [...mentioned][0] : "other";
}
