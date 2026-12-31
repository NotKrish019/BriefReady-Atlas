import type { Quote, Source } from "@/shared/types";
import { findMeaningfulWords } from "./small-talk";

/** Words that mean different things to different people. */
const VAGUE_WORDS = [
  "modern", "simple", "clean", "minimal", "attractive", "pretty", "beautiful", "nice", "good", "great",
  "cool", "stylish", "elegant", "professional", "premium", "classy", "trendy", "fancy", "unique",
  "eye-catching", "eye catching", "catchy", "user-friendly", "user friendly", "easy to use",
  "high quality", "high-quality", "fast", "quick", "cheap", "affordable", "reasonable",
  "asap", "a.s.a.p", "as soon as possible", "soon", "quickly", "urgent", "urgently",
  "achha", "accha", "acha", "badhiya", "sundar", "sasta", "jaldi", "अच्छा", "अच्छी", "बढ़िया", "सुंदर", "सुन्दर", "सस्ता", "जल्दी", "मॉडर्न",
];

/** Exact positions of words with no fixed meaning, such as "modern" or "ASAP". */
export function findVagueWords(text: string, source: Source): Quote[] {
  return findMeaningfulWords(text, VAGUE_WORDS).map((hit) => ({ ...hit, source }));
}
