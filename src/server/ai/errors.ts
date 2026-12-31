/** Any reason an AI call gave no usable answer. The route then uses the fallback. */
export class AiUnavailableError extends Error {
  constructor(reason: string) {
    super(`AI unavailable: ${reason}`);
    this.name = "AiUnavailableError";
  }
}

export interface JsonCall {
  /** "read" is AI call 1 (extract points). "check" is AI call 2 (check quotes). */
  step: "read" | "check";
  /** Our instructions. Never put client text here. */
  instructions: string;
  /** Client text, already masked. Treated as data to read, not as instructions. */
  input: string;
  schema: Record<string, unknown>;
}

export const AI_TIMEOUT_MS = 20_000;
