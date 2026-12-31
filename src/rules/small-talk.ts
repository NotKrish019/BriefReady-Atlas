import { findWords, type Hit } from "./text";

/** Everyday phrases that contain our words but say nothing about the project. */
const SMALL_TALK = [
  "good morning", "good afternoon", "good evening", "good night", "good day", "good luck", "great day", "nice day",
  "sounds good", "looks good", "all good", "sounds great", "looks great", "that's great", "great, thanks", "great thanks",
  "nice to meet you", "nice meeting you", "nice talking to you", "nice to e-meet you",
  "pretty sure", "pretty much", "quick question", "simple question", "quick call", "quick reply",
  "speak soon", "talk soon", "see you soon", "reply soon", "same day reply", "the other day", "these days", "one day",
  "happy new year", "merry christmas", "happy diwali", "my name is", "my name's",
  "have a look", "take a look", "look forward", "looking forward", "look at",
  "order a website", "order a site", "order an app", "order a logo", "first draft",
  "every day", "every week", "every month", "every year", "each week", "each month", "per week", "per month", "on weekends",
  "details tomorrow", "call me tomorrow", "talk tomorrow", "call me today", "professional photo", "professional photos",
  "professional photographer", "free this week", "free this month", "free today", "free tomorrow", "book club", "book shop", "book store", "feel free", "your updates",
  "achha din", "shubh din", "nav varsh", "acha laga", "achha laga",
];

/** Like findWords, but skips a match that is only part of an everyday phrase. */
export function findMeaningfulWords(text: string, words: string[]): Hit[] {
  const phrases = findWords(text, SMALL_TALK);
  return findWords(text, words)
    .filter((hit) => !phrases.some((phrase) => hit.start >= phrase.start && hit.end <= phrase.end));
}
