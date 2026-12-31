import "server-only";
import { AiUnavailableError } from "./ai/errors";

/**
 * Use the rules-only result when the AI is unavailable. Any other error is a
 * mistake in our own code, so it is passed on and not disguised as an AI problem.
 */
export async function withFallback<T>(askAi: () => Promise<T>, applyRules: () => T): Promise<T> {
  try {
    return await askAi();
  } catch (error) {
    if (!(error instanceof AiUnavailableError)) throw error;
    console.warn(error.message); // Only our own words, such as "status 429". Never client text.
    return applyRules();
  }
}
